#!/usr/bin/env python3
"""
Muxes the 60fps Hardware-GPU walkthrough capture + Pipecat Kokoro-82M narration
into a silky-smooth 60fps H.264 / 48 kHz AAC MP4 ready for Google Drive.
"""
import subprocess
from pathlib import Path

ASSETS_DIR = Path("/home/chivda/ai-team/interactup/submission/walkthrough_assets")
VIDEO_IN = ASSETS_DIR / "walkthrough_60fps_raw.mp4"
AUDIO_IN = ASSETS_DIR / "narration_full.wav"
OUT_MP4 = Path("/home/chivda/ai-team/interactup/submission/InteractUp_Civic_Agora_Walkthrough.mp4")

def probe_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    ).strip()
    return float(out)

vid_dur = probe_duration(VIDEO_IN)
aud_dur = probe_duration(AUDIO_IN)
print(f"60fps GPU Video duration: {vid_dur:.2f}s | Pipecat Audio duration: {aud_dur:.2f}s")

cmd = [
    "ffmpeg",
    "-y",
    "-i",
    str(VIDEO_IN),
    "-i",
    str(AUDIO_IN),
    "-filter_complex",
    "[1:a]aresample=48000,loudnorm=I=-16:TP=-1.5:LRA=11[a]",
    "-map",
    "0:v:0",
    "-map",
    "[a]",
    "-c:v",
    "copy",
    "-c:a",
    "aac",
    "-ar",
    "48000",
    "-b:a",
    "192k",
    "-movflags",
    "+faststart",
    "-shortest",
    str(OUT_MP4),
]

subprocess.run(cmd, check=True)

info = subprocess.check_output(
    [
        "ffprobe",
        "-v",
        "error",
        "-show_entries",
        "format=duration,size:stream=codec_name,width,height,r_frame_rate,avg_frame_rate,sample_rate",
        "-of",
        "json",
        str(OUT_MP4),
    ],
    text=True,
)
print("Final 60fps MP4:", OUT_MP4)
print(info)
