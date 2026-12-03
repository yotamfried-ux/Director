import json, subprocess
from pathlib import Path
from PIL import Image,ImageStat
out=Path("out")
assert len(list(out.glob("tori-proof-*.png")))==5
for p in out.glob("*.png"):
 image=Image.open(p).convert("RGB")
 assert image.size==(1080,1920),p
 assert max(ImageStat.Stat(image).stddev)>16,p
assert (out/"english-layout-proof.png").exists()
media=out/"tori-remotion-preview.mp4"
raw=subprocess.check_output(["ffprobe","-v","error","-show_streams","-show_format","-of","json",str(media)])
obj=json.loads(raw)
v=next(x for x in obj["streams"] if x["codec_type"]=="video")
a=next(x for x in obj["streams"] if x["codec_type"]=="audio")
assert (v["width"],v["height"],v["codec_name"])==(1080,1920,"h264")
assert a["channels"]==2 and a["codec_name"]=="aac"
assert 13<float(obj["format"]["duration"])<14
print("Verified five Hebrew output frames, one English layout frame, and 1080×1920 H.264 with stereo AAC.")
