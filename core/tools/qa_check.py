"""
Mushanhe Video Engine — 成片出片检查（只用 ffmpeg / ffprobe，不装新东西）

用法:
  python core/tools/qa_check.py output/ep01.mp4          # 检查并在 mp4 旁边写 _检查.md / _检查.json
  python core/tools/qa_check.py output/ep01.mp4 --no-write

4 项检查（结果四档：FAIL / WARN / PASS / 未运行；某项没跑成记「未运行」，不算通过）：
  ① 音画时长：音轨与视频轨时长差 > 1 帧           → FAIL（没有音轨也算 FAIL）
  ② 黑屏    ：blackdetect 连续 ≥ 0.5 秒            → FAIL
              （贴着片头 0 秒起 / 片尾到最后一帧、且 ≤ 1.0 秒，算淡入淡出 → WARN）
  ③ 卡住不动：freezedetect 连续 ≥ 2 秒             → WARN（口播人像动作小，故不判 FAIL）
  ④ 响度    ：整片不在 −14 ± 1 LUFS，或真峰值 > −1 dBTP → WARN

每条问题都写出「第几秒 到 第几秒」。只报告，不自动修；mp4 不会被改动或删除。
退出码：有 FAIL → 1，否则 0（参数错误 → 2）。
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

BLACK_MIN_SEC = 0.5      # ② 黑屏阈值
BLACK_FADE_MAX = 1.0     # ② 贴着片头 / 片尾且 ≤ 此秒数 → 算淡入淡出，只 WARN
EDGE_TOL = 0.1           # ② 判断"贴着片头 / 片尾"的容差（约 3 帧）
FREEZE_MIN_SEC = 2.0     # ③ 定格阈值
LUFS_TARGET, LUFS_TOL = -14.0, 1.0
TP_MAX = -1.0
RANK = {"PASS": 0, "WARN": 1, "未运行": 2, "FAIL": 3}   # 总评取最差；未运行不算通过


def run(cmd, timeout=3600):
    r = subprocess.run(cmd, capture_output=True, timeout=timeout)
    return r.returncode, r.stdout.decode("utf-8", "replace"), r.stderr.decode("utf-8", "replace")


def tfmt(sec):
    return f"{sec:.2f}s"


def rng(a, b):
    return f"第 {a:.2f} 秒到第 {b:.2f} 秒"


def item(key, title, status, summary, problems=None, extra=None):
    return {"key": key, "title": title, "status": status, "summary": summary,
            "problems": problems or [], "extra": extra or {}}


def not_run(key, title, why):
    return item(key, title, "未运行", f"没跑成：{why}")


# ---------- 探测 ----------
def probe(path):
    rc, out, err = run(["ffprobe", "-v", "error", "-show_entries",
                        "stream=codec_type,duration,r_frame_rate,avg_frame_rate,nb_frames:format=duration",
                        "-of", "json", str(path)], 120)
    if rc != 0:
        raise RuntimeError(f"ffprobe 失败：{err.strip()[:200]}")
    j = json.loads(out)
    v = next((s for s in j.get("streams", []) if s.get("codec_type") == "video"), None)
    a = next((s for s in j.get("streams", []) if s.get("codec_type") == "audio"), None)
    fdur = float((j.get("format") or {}).get("duration") or 0)

    def num(s, k):
        try:
            return float(s.get(k))
        except (TypeError, ValueError):
            return None

    def fps(s):
        for k in ("avg_frame_rate", "r_frame_rate"):
            try:
                n, d = s[k].split("/")
                if float(d) > 0 and float(n) > 0:
                    return float(n) / float(d)
            except Exception:
                pass
        return None

    return {"v_dur": num(v, "duration") if v else None, "a_dur": num(a, "duration") if a else None,
            "has_video": v is not None, "has_audio": a is not None, "fps": fps(v) if v else None, "format_dur": fdur}


# ---------- ① 音画时长 ----------
def check_duration(info):
    key, title = "duration", "① 音画时长"
    if not info["has_video"]:
        return item(key, title, "FAIL", "文件里没有视频轨", [{"start": 0, "end": 0, "text": "没有视频轨"}])
    if not info["has_audio"]:
        return item(key, title, "FAIL", "文件里没有音轨", [{"start": 0.0, "end": info["format_dur"], "text": f"{rng(0, info['format_dur'])}：整片没有音轨"}])
    vd = info["v_dur"] or info["format_dur"]
    ad = info["a_dur"]
    fps = info["fps"]
    if ad is None or not vd or not fps:
        return not_run(key, title, "读不到音轨或视频轨时长 / 帧率")
    tol = 1.0 / fps
    diff = abs(vd - ad)
    base = f"视频轨 {vd:.3f}s · 音轨 {ad:.3f}s · 差 {diff * 1000:.0f}ms（1 帧 = {tol * 1000:.1f}ms）"
    extra = {"video_sec": vd, "audio_sec": ad, "diff_sec": diff, "frame_sec": tol}
    if diff > tol + 1e-6:
        lo, hi = sorted((vd, ad))
        who = "音轨比画面短" if ad < vd else "音轨比画面长"
        return item(key, title, "FAIL", base, [{"start": lo, "end": hi, "text": f"{rng(lo, hi)}：{who} {diff:.3f} 秒"}], extra)
    return item(key, title, "PASS", base, extra=extra)


# ---------- ② 黑屏 ----------
def check_black(path, dur):
    key, title = "black", "② 黑屏"
    rc, _, err = run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-vf",
                      f"blackdetect=d={BLACK_MIN_SEC}:pix_th=0.10", "-an", "-f", "null", "-"])
    if rc != 0:
        return not_run(key, title, f"ffmpeg 退出码 {rc}：{err.strip()[-160:]}")
    fails, fades = [], []
    for m in re.finditer(r"black_start:([\d.]+)\s+black_end:([\d.]+)\s+black_duration:([\d.]+)", err):
        s, e, d = float(m[1]), float(m[2]), float(m[3])
        at_head, at_tail = s <= EDGE_TOL, e >= dur - EDGE_TOL
        if (at_head or at_tail) and d <= BLACK_FADE_MAX:
            where = "片头" if at_head else "片尾"
            fades.append({"start": s, "end": e, "text": f"{rng(s, e)}：{where}黑屏 {d:.2f} 秒（≤{BLACK_FADE_MAX:g} 秒，按淡入淡出处理）"})
        else:
            fails.append({"start": s, "end": e, "text": f"{rng(s, e)}：连续黑屏 {d:.2f} 秒"})
    if fails:
        return item(key, title, "FAIL", f"发现 {len(fails)} 段连续 ≥{BLACK_MIN_SEC:g} 秒的黑屏", fails + fades)
    if fades:
        return item(key, title, "WARN", f"片头 / 片尾有 {len(fades)} 段 ≤{BLACK_FADE_MAX:g} 秒的黑屏，按淡入淡出处理，请确认是有意的", fades)
    return item(key, title, "PASS", f"没有连续 ≥{BLACK_MIN_SEC:g} 秒的黑屏")


# ---------- ③ 卡住不动 ----------
def check_freeze(path, dur):
    key, title = "freeze", "③ 卡住不动"
    rc, _, err = run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-vf",
                      f"freezedetect=n=-60dB:d={FREEZE_MIN_SEC}", "-an", "-f", "null", "-"])
    if rc != 0:
        return not_run(key, title, f"ffmpeg 退出码 {rc}：{err.strip()[-160:]}")
    starts = [float(x) for x in re.findall(r"freeze_start:\s*([\d.]+)", err)]
    ends = [float(x) for x in re.findall(r"freeze_end:\s*([\d.]+)", err)]
    probs = []
    for i, s in enumerate(starts):
        e = ends[i] if i < len(ends) else dur   # 一直定格到片尾时没有 freeze_end
        if e - s >= FREEZE_MIN_SEC - 1e-6:
            probs.append({"start": s, "end": e, "text": f"{rng(s, e)}：画面定格 {e - s:.2f} 秒"})
    if probs:
        return item(key, title, "WARN", f"发现 {len(probs)} 段连续 ≥{FREEZE_MIN_SEC:g} 秒的定格（口播人像动作小，只提醒）", probs)
    return item(key, title, "PASS", f"没有连续 ≥{FREEZE_MIN_SEC:g} 秒的定格")


# ---------- ④ 响度 ----------
def check_loudness(path, dur, has_audio):
    key, title = "loudness", "④ 响度"
    if not has_audio:
        return not_run(key, title, "没有音轨")
    rc, _, err = run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-vn", "-af",
                      "ebur128=peak=true:framelog=verbose", "-f", "null", "-"])
    if rc != 0:
        return not_run(key, title, f"ffmpeg 退出码 {rc}：{err.strip()[-160:]}")
    mi = re.search(r"Integrated loudness:\s*I:\s*(-?[\d.]+|-?inf)\s*LUFS", err)
    mp = re.search(r"True peak:\s*Peak:\s*(-?[\d.]+|-?inf)\s*dBFS", err)
    if not mi or not mp:
        return not_run(key, title, "读不到 ebur128 汇总")

    def fl(x):
        return float(x)   # float("-inf") 可直接解析

    lufs, tp = fl(mi[1]), fl(mp[1])
    probs = []
    if lufs == float("-inf") or abs(lufs - LUFS_TARGET) > LUFS_TOL:
        probs.append({"start": 0.0, "end": dur, "text":
                      f"{rng(0, dur)}：整片响度 {lufs:.1f} LUFS，不在 {LUFS_TARGET:g}±{LUFS_TOL:g} 范围内"})
    if tp > TP_MAX:
        # 逐帧日志里找出真峰值超标的时间段
        hot = []
        for m in re.finditer(r"t:\s*([\d.]+)\s.*?TPK:\s*(-?[\d.]+|-?inf)\s+(-?[\d.]+|-?inf)\s*dBFS", err):
            t, pk = float(m[1]), max(fl(m[2]), fl(m[3]))
            if pk > TP_MAX:
                hot.append(t)
        segs = []
        for t in hot:
            if segs and t - segs[-1][1] <= 0.25:
                segs[-1][1] = t
            else:
                segs.append([t, t])
        if not segs:
            segs = [[0.0, dur]]
        for s, e in segs[:10]:
            probs.append({"start": s, "end": max(e, s + 0.1), "text":
                          f"{rng(s, max(e, s + 0.1))}：真峰值超过 {TP_MAX:g} dBTP（全片最高 {tp:.1f} dBTP）"})
        if len(segs) > 10:
            probs.append({"start": segs[10][0], "end": dur, "text": f"另有 {len(segs) - 10} 段真峰值超标，未逐条列出"})
    base = f"整片响度 {lufs:.1f} LUFS（目标 {LUFS_TARGET:g}±{LUFS_TOL:g}）· 真峰值 {tp:.1f} dBTP（上限 {TP_MAX:g}）"
    extra = {"lufs": lufs if lufs != float("-inf") else None, "true_peak_dbtp": tp if tp != float("-inf") else None}
    if probs:
        return item(key, title, "WARN", base, probs, extra)
    return item(key, title, "PASS", base, extra=extra)


# ---------- 汇总 / 写文件 ----------
def overall(items):
    return max((i["status"] for i in items), key=lambda s: RANK[s])


def render_md(path, dur, items, total):
    icon = {"PASS": "✅", "WARN": "⚠️", "FAIL": "❌", "未运行": "⏸️"}
    L = [f"# 出片检查：{path.name}", "",
         f"- 总评：**{total}** {icon[total]}", f"- 片长：{dur:.2f} 秒", "- 说明：只报告，不自动修；有 FAIL 不能说“做好了”。", "",
         "| 检查项 | 结果 | 说明 |", "|---|---|---|"]
    for i in items:
        L.append(f"| {i['title']} | {i['status']} {icon[i['status']]} | {i['summary']} |")
    bad = [i for i in items if i["problems"]]
    if bad:
        L += ["", "## 问题明细（第几秒到第几秒）", ""]
        for i in bad:
            L.append(f"### {i['title']} · {i['status']}")
            L += [f"- {p['text']}" for p in i["problems"]]
            L.append("")
    nr = [i for i in items if i["status"] == "未运行"]
    if nr:
        L += ["## 未运行（不算通过，需要补跑）", ""] + [f"- {i['title']}：{i['summary']}" for i in nr] + [""]
    return "\n".join(L) + "\n"


def main():
    for s in (sys.stdout, sys.stderr):
        try:
            s.reconfigure(encoding="utf-8")
        except Exception:
            pass
    ap = argparse.ArgumentParser(description="Mushanhe Video Engine — 成片出片检查（ffmpeg / ffprobe）")
    ap.add_argument("video", help="要检查的 mp4")
    ap.add_argument("--no-write", action="store_true", help="只打印，不在 mp4 旁边写 _检查.md / _检查.json")
    args = ap.parse_args()
    path = Path(args.video).resolve()
    if not path.is_file():
        print(f"找不到文件：{path}")
        sys.exit(2)
    if not shutil.which("ffmpeg") or not shutil.which("ffprobe"):
        print("找不到 ffmpeg / ffprobe（需要在 PATH 里）")
        sys.exit(2)

    try:
        info = probe(path)
    except Exception as e:
        print(f"[qa] 读不了文件：{e}")
        items = [not_run(k, t, str(e)) for k, t in (("duration", "① 音画时长"), ("black", "② 黑屏"),
                                                    ("freeze", "③ 卡住不动"), ("loudness", "④ 响度"))]
        info = {"format_dur": 0.0, "has_audio": False}
    else:
        dur = info["v_dur"] or info["format_dur"]
        with ThreadPoolExecutor(3) as ex:
            f_black = ex.submit(check_black, path, dur) if info["has_video"] else None
            f_freeze = ex.submit(check_freeze, path, dur) if info["has_video"] else None
            f_loud = ex.submit(check_loudness, path, dur, info["has_audio"])
            safe = lambda f, k, t: (not_run(k, t, "没有视频轨") if f is None else _get(f, k, t))
            items = [check_duration(info), safe(f_black, "black", "② 黑屏"),
                     safe(f_freeze, "freeze", "③ 卡住不动"), _get(f_loud, "loudness", "④ 响度")]
    dur = info.get("v_dur") or info.get("format_dur") or 0.0
    total = overall(items)

    print(f"[qa] {path.name} · 片长 {dur:.2f}s")
    for i in items:
        print(f"  {i['title']}  {i['status']}  {i['summary']}")
        for p in i["problems"]:
            print(f"      - {p['text']}")
    print(f"[qa] 总评 {total}")

    if not args.no_write:
        md, js = path.with_name(path.stem + "_检查.md"), path.with_name(path.stem + "_检查.json")
        md.write_text(render_md(path, dur, items, total), encoding="utf-8")
        js.write_text(json.dumps({"file": path.name, "duration_sec": dur, "overall": total, "items": items},
                                 ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"[qa] 已写 {md.name} 和 {js.name}（在 mp4 旁边）")
    sys.exit(1 if total == "FAIL" else 0)


def _get(fut, k, t):
    try:
        return fut.result()
    except Exception as e:
        return not_run(k, t, f"{type(e).__name__}: {e}")


if __name__ == "__main__":
    main()
