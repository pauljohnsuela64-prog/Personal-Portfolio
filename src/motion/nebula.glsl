#version 300 es
precision highp float;
uniform sampler2D grain;
uniform vec4 view; // framebuffer size, scene travel, phone composition
uniform vec3 drift; // damped pointer, time
out vec4 pixel;

// The two independent channels of Grazing's repeat-wrapped noise texture
// displace the gas in both axes. Rotate each octave to break up the lattice.
vec2 cloud(vec2 q) {
  vec2 sum = vec2(0.);
  float gain = .53;
  for (int i = 0; i < 5; ++i) {
    sum += gain * (texture(grain, q / 256.).rg - .5);
    q = mat2(1.66, 1.27, -1.27, 1.66) * q + vec2(13.2, 5.7);
    gain *= .51;
  }
  return sum;
}

void main() {
  vec2 uv = gl_FragCoord.xy / view.xy;
  uv.y = 1. - uv.y;
  float t = drift.z * .027;
  vec2 center = mix(vec2(.745,.355),vec2(.72,.39),view.w);
  vec2 q = (uv - center) * vec2(view.x / view.y,1.);
  q += vec2(-.014,-.01) * drift.xy + vec2(.07,.22) * view.z;
  q = mat2(.88,.475,-.475,.88) * q;

  vec2 wind = cloud(q * 3.4 + vec2(9.6 + t,18.5));
  vec2 fold = cloud(q * 7. + wind * 2.1 - vec2(.5*t,t));
  vec2 p = q + wind * .145 + fold * .052;
  vec2 fine = cloud(p * vec2(21.,43.) + fold * 1.4 + vec2(.8*t,0.));
  float d = p.y + .042 * sin(q.x * 9. + .4*t) + .024 * fine.x;
  float body = exp(-abs(d)*7.2 - q.x*q.x*2.4);
  float ridge = exp(-abs(d + .027)*48.);
  float light = max(0.,.62 + fold.x + .82*fine.y + .42*wind.x);
  float veil = smoothstep(-.03,.009,d + .018 * fine.y);
  float knots = exp(-13. * dot(p,p)) * light;
  vec3 blue = vec3(.055,.27,.86);
  vec3 violet = vec3(.42,.12,.94);
  vec3 gas = mix(blue,violet,smoothstep(-.19,.2,p.x + wind.y));
  vec3 sky = vec3(.008,.014,.047) + vec3(.04,.065,.21)*exp(-3.4*abs(q.y))*(.8+wind.y);
  sky += gas * body * light * (.28 + .94*veil);
  sky += vec3(.51,.64,1.) * body * pow(light,3.) * (.4+veil);
  sky += vec3(1.3,.66,.37) * knots * (ridge + .38*body*light);
  sky *= 1. - .72*exp(-abs(d-.006)*65.)*smoothstep(-.24,.13,fold.y);
  float safe = smoothstep(.26,.67,uv.x) * (1.-smoothstep(.42,.7,uv.y));
  float phone = smoothstep(.21,.37,uv.y)*(1.-smoothstep(.43,.57,uv.y));
  sky *= .10 + .90 * mix(safe,phone,view.w);
  // Fine particles travel with the cloud. The near stars use the shared point pass.
  vec2 field = (q + drift.xy * .008 + vec2(.006*t, .022*t)) * view.y / 11.;
  vec2 seed = texture(grain, (floor(field)+.5) / 256.).rg;
  vec2 delta = fract(field) - (.14 + .72 * seed);
  float spark = smoothstep(.87,1.,seed.x) * exp(-dot(delta, delta)*155.);
  sky += vec3(.84,.78,1.) * spark * (.14 + .83*body);
  float dust = texture(grain,(gl_FragCoord.xy+.5)/256.).g;
  pixel = vec4(1.-exp(-sky) + (dust-.5)*.019,1.);
}
