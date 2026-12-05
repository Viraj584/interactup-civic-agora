#!/usr/bin/env python3
"""
Synthesizes the InteractUp Civic Agora Walkthrough narration using Pipecat's
open-source local KokoroTTSService (pipecat-ai[kokoro]).

Outputs:
  - /home/chivda/ai-team/interactup/submission/walkthrough_assets/scene_XX.wav
  - /home/chivda/ai-team/interactup/submission/walkthrough_assets/narration_full.wav
  - /home/chivda/ai-team/interactup/submission/walkthrough_assets/timeline.json
"""
import asyncio
import json
import os
import wave
from pathlib import Path

from pipecat.frames.frames import TTSAudioRawFrame
from pipecat.services.kokoro.tts import KokoroTTSService

OUT_DIR = Path("/home/chivda/ai-team/interactup/submission/walkthrough_assets")
OUT_DIR.mkdir(parents=True, exist_ok=True)

PAUSE_BETWEEN_SCENES_SEC = 0.65

SCENES = [
    {
        "id": "scene_01_hero_3d",
        "title": "Civic Agora Vision & 3D Resonance Observatory",
        "text": (
            "Welcome to InteractUp Civic Agora — our complete reimagining of interactup.in. "
            "Built for students, colleges, brands, and campus communities across India, "
            "it opens with an interactive 3D Resonance Observatory representing forty-five campus chapters. "
            "You can drag directly to orbit the sculpted harmonic core, fire an acoustic pulse, "
            "and step across flagship chapters like Delhi University and IIT Delhi."
        ),
    },
    {
        "id": "scene_02_audiences_theme",
        "title": "Four-Audience Lens Switcher & Dark Mode",
        "text": (
            "At the top, the Audience Lens dynamically reshapes the entire experience for Students, "
            "Colleges and Deans, Brands and Sponsors, or Community Builders. "
            "Every surface honors verified WCAG double-A contrast in both ivory Light Mode "
            "and studio charcoal Dark Mode — including our custom GLSL 3D shader backdrop — "
            "while bringing InteractUp's five thousand builders and ninety-eight percent anxiety reduction "
            "into the open instead of hiding them behind modals."
        ),
    },
    {
        "id": "scene_03_speak_booth",
        "title": "Speak Booth 2.0 & Live Certificate Minting",
        "text": (
            "Using the floating Studio Dock, students jump straight into Speak Booth two point oh. "
            "They pick a Mock Press, Case Strategy, or Founder Pitch prompt, choose live microphone "
            "or simulator mode, and race a thirty-second tabular clock as a thirty-six-band acoustic waveform "
            "tracks speaking pace and filler words. "
            "Finishing a take banks real Streak XP and mints a live, verifiable InteractUp certificate ID."
        ),
    },
    {
        "id": "scene_04_immersion",
        "title": "Native Delhi University Immersion Lab",
        "text": (
            "For Deans, IQAC, and Placement Cells, the Delhi University Immersion Lab is now natively integrated "
            "with zero nested iframes. Institutions slide cohort size and duration to calculate transparent "
            "three thousand rupee per student per day pricing in real time, inspect a three-sixty degree behavioral "
            "skill radar, filter ten curated Mind-Game arenas, explore the seven-day itinerary, "
            "and generate a tailored proposal brief."
        ),
    },
    {
        "id": "scene_05_partners",
        "title": "Brands & Campus Talent Studio",
        "text": (
            "We also built a dedicated Brand and Talent Studio for companies and sponsors. "
            "Partners can configure Title, Case Track, or Campus Talent tiers across five to forty-five chapters, "
            "forecast student reach and vetted finalists for flagship formats like STRAT-X and Nexus, "
            "and submit a structured collaboration brief in seconds."
        ),
    },
    {
        "id": "scene_06_arena_verify",
        "title": "Open Certificate Verifier, Circle Matchmaker & Core Committee",
        "text": (
            "In Verify and Arena, anyone can validate official certificate IDs — including the credential "
            "we just minted in Speak Booth. Students can also match into live weekly circles with instant "
            "calendar invites instead of scattered external forms, track their Bronze to Gold progression, "
            "and meet the twenty-twenty-six National Core Committee."
        ),
    },
    {
        "id": "scene_07_closing",
        "title": "Unified Booking Desk & Closing",
        "text": (
            "From one unified booking desk and real-time 3D observatory to live speaking telemetry "
            "and institutional immersion calculators, InteractUp Civic Agora turns youth leadership "
            "into an unforgettable digital experience. Thank you for exploring our submission."
        ),
    },
]


def write_wav(path: Path, pcm_bytes: bytes, sample_rate: int, channels: int = 1) -> float:
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(channels)
        wf.setsampwidth(2)  # 16-bit PCM
        wf.setframerate(sample_rate)
        wf.writeframes(pcm_bytes)
    frames = len(pcm_bytes) // (2 * channels)
    return frames / float(sample_rate)


async def synthesize_all() -> None:
    # Try KokoroTTSService settings API (compatible across recent Pipecat releases)
    try:
        tts = KokoroTTSService(
            settings=KokoroTTSService.Settings(
                voice="af_heart",
                speed=1.04,
            )
        )
    except Exception:
        tts = KokoroTTSService(voice_id="af_heart")

    timeline = []
    full_pcm = bytearray()
    sample_rate = 24000
    channels = 1
    cursor_sec = 0.0

    for idx, scene in enumerate(SCENES, start=1):
        chunks = bytearray()
        async for frame in tts.run_tts(scene["text"], context_id=scene["id"]):
            if isinstance(frame, TTSAudioRawFrame):
                sample_rate = frame.sample_rate
                channels = frame.num_channels
                chunks.extend(frame.audio)

        wav_path = OUT_DIR / f"{scene['id']}.wav"
        dur_sec = write_wav(wav_path, bytes(chunks), sample_rate, channels)
        timeline.append(
            {
                "index": idx,
                "id": scene["id"],
                "title": scene["title"],
                "start_sec": round(cursor_sec, 3),
                "speech_sec": round(dur_sec, 3),
                "slot_sec": round(dur_sec + PAUSE_BETWEEN_SCENES_SEC, 3),
                "wav": str(wav_path),
            }
        )
        full_pcm.extend(chunks)
        pause_bytes = int(sample_rate * PAUSE_BETWEEN_SCENES_SEC) * 2 * channels
        full_pcm.extend(b"\x00" * pause_bytes)
        cursor_sec += dur_sec + PAUSE_BETWEEN_SCENES_SEC
        print(f"[{idx}/{len(SCENES)}] {scene['id']}: {dur_sec:.2f}s @ {sample_rate}Hz")

    full_wav = OUT_DIR / "narration_full.wav"
    total_dur = write_wav(full_wav, bytes(full_pcm), sample_rate, channels)

    manifest = {
        "engine": "pipecat-ai (KokoroTTSService / Kokoro-82M ONNX)",
        "voice": "af_heart",
        "sample_rate": sample_rate,
        "channels": channels,
        "pause_between_scenes_sec": PAUSE_BETWEEN_SCENES_SEC,
        "total_duration_sec": round(total_dur, 3),
        "full_wav": str(full_wav),
        "scenes": timeline,
    }
    timeline_path = OUT_DIR / "timeline.json"
    timeline_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"Done! Full narration: {total_dur:.2f}s -> {full_wav}")


if __name__ == "__main__":
    asyncio.run(synthesize_all())
