"""One resident CPU voice model. Read a line of JSON, return one base64 MPEG clip."""
import base64
import json
import os
import sys
import lameenc
import onnxruntime as ort
from piper import PiperVoice, SynthesisConfig
from piper.config import PiperConfig

os.nice(8)
model = os.path.join(sys.argv[1], "de_DE-mls-medium.onnx")
opt = ort.SessionOptions()
opt.intra_op_num_threads = opt.inter_op_num_threads = 1
with open(model + ".json", encoding="utf-8") as f:
    config = PiperConfig.from_dict(json.load(f))
voice = PiperVoice(config=config, session=ort.InferenceSession(
    model, sess_options=opt, providers=["CPUExecutionProvider"]))


def speak(speaker, text):
    encoder = lameenc.Encoder()
    encoder.set_bit_rate(64)
    encoder.set_in_sample_rate(config.sample_rate)
    encoder.set_channels(1)
    encoder.set_quality(4)
    settings = SynthesisConfig(speaker_id=speaker, noise_scale=0.36, noise_w_scale=0.35)
    result = bytearray()
    for chunk in voice.synthesize(text, syn_config=settings):
        result.extend(encoder.encode(chunk.audio_int16_bytes))
        result.extend(encoder.encode(bytes(7600)))
    result.extend(encoder.flush())
    return result


if __name__ == "__main__":
    for line in sys.stdin:
        try:
            print(base64.b64encode(speak(**json.loads(line))).decode("ascii"), flush=True)
        except Exception:
            print("-", flush=True)
