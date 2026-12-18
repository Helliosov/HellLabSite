set -eu
g++ -std=c++17 -O3 -ffast-math -fopenmp opening.cpp -o /tmp/hlrender
/tmp/hlrender | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgb24 -s 1280x720 -r 24 -i - -c:v libx264 -threads 3 -crf 20 -pix_fmt yuv420p -movflags +faststart opening.mp4
ffmpeg -loglevel error -y -i opening.mp4 -vf scale=1152:648 -crf 26 -preset fast -movflags faststart web.mp4
