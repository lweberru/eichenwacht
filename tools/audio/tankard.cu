// Pewter tankard, oak tabletop. One independent sample per CUDA thread.
// nvcc -O2 tankard.cu -o tankard && ./tankard > knock.s16le (mono, 48 kHz)
#include <cstdio>
#include <cmath>
#include <cuda_runtime.h>
#define CHECK(x) if (cudaSuccess != (x)) return 1
constexpr int count = 60000;
__device__ float knock(float t, int i) {
  if (t <= 0) return 0;
  unsigned v = (i+73u)*2654435761u;
  v ^= v >> 15;
  v *= 2246822519u;
  const float noise = (int)v / 2147483648.f;
  const float phase = 6.2831853f * t;
  // Head, two timber modes, rim and lid. A second softer tap as the base settles.
  const float oak = .60f * sinf(phase*137+0.9f*(1-expf(-190*t)))*expf(-34*t)
                  + .25f * sinf(phase*264)*expf(-49*t) + .19f * sinf(phase*512)*expf(-68*t);
  const float rim = .071f * sinf(phase*1190)*expf(-16*t)
                  + .044f * sinf(phase*2076)*expf(-21*t) + .032f * sinf(phase*3234)*expf(-36*t);
  return (oak + rim + noise*(.28f*expf(-340*t)+.06f*expf(-92*t)))*fminf(1,3700*t);
}
__global__ void sound(short *out) {
  int i=blockDim.x*blockIdx.x+threadIdx.x;
  if (i>=count) return;
  float t=i/48000.f-.10f;
  float dry=knock(t,i)+.21f*knock(t-.017f,i-816);
  float room=.12f*knock(t-.029f,i-1392)+.076f*knock(t-.048f,i-2304)+.04f*knock(t-.085f,i-4080);
  out[i]=(short)(30000*tanhf(dry+room));
}
int main() {
  short data[count], *device;
  CHECK(cudaMalloc(&device,sizeof data));
  sound<<<(count+255)/256,256>>>(device);
  CHECK(cudaMemcpy(data,device,sizeof data,cudaMemcpyDeviceToHost));
  CHECK(cudaFree(device));
  return fwrite(data,sizeof(short),count,stdout)==count ? 0 : 1;
}
