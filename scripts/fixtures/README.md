# Browser-export fixture

`color-change-tone.webm` is a synthetic four-second 320×240, 15 fps VP8/Opus
file: blue turns red at 1 second and a 440 Hz tone plays throughout. No
third-party footage or audio is included. It can be regenerated with ffmpeg:

```sh
ffmpeg -f lavfi -i "color=c=blue:s=320x240:r=15:d=4,drawbox=x=0:y=0:w=iw:h=ih:color=red:t=fill:enable='gte(t,1)'" \
  -f lavfi -i "sine=frequency=440:sample_rate=48000:duration=4" \
  -c:v libvpx -deadline realtime -cpu-used 8 -b:v 150k \
  -c:a libopus -b:a 64k -shortest -y color-change-tone.webm
```
