set -eu
mkdir -p glass
g++ -O3 -ffast-math -fopenmp glass.cpp -o /tmp/glass
for i in $(seq 0 42); do
/tmp/glass "$(awk "BEGIN{print -.78+$i*.02}")" 1260 | convert ppm:- -resize 940 -quality 91 glass/$i.webp
done
