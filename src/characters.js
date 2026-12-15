const ink = '#253922';
const colors = {
  paper: '#fbf4de', green: '#a8bb63', greenDark: '#718647', red: '#b25237',
  rust: '#d5764d', plum: '#512d29', rose: '#e09371', gold: '#e1b359',
};

function shape(ctx, outline, fill, stroke = ink, width = 2.2) {
  const path = new Path2D(outline);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill(path);
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke(path);
  }
}

function dot(ctx, x, y, radius, fill) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function frog(ctx) {
  const { paper, green, greenDark, rose, red } = colors;
  shape(ctx, 'M22 88 Q7 94 12 104 Q16 111 43 107 L79 108 Q105 111 103 100 Q100 91 84 87Z', greenDark);
  shape(ctx, 'M36 61 Q19 76 23 92 Q29 108 60 107 Q88 106 94 90 Q99 75 78 60Z', green);
  shape(ctx, 'M43 76 Q35 87 46 97 Q58 104 72 96 Q84 87 75 78Z', '#ced08b', null);
  shape(ctx, 'M20 50 Q15 39 23 29 Q30 19 44 25 Q50 28 52 34 Q58 32 68 33 Q74 20 87 23 Q102 25 102 40 Q102 46 99 50 Q106 57 100 65 Q93 77 64 78 Q31 78 18 66 Q10 60 20 50Z', green);
  shape(ctx, 'M24 36 Q28 30 35 30 Q44 30 46 38 Q47 46 37 49 Q24 50 24 41Z', paper, ink, 1.5);
  shape(ctx, 'M75 36 Q77 28 86 28 Q95 29 96 37 Q96 46 87 47 Q76 47 75 39Z', paper, ink, 1.5);
  dot(ctx, 36, 39, 3.2, ink);
  dot(ctx, 85, 37, 3.2, ink);
  dot(ctx, 27, 56, 4, rose);
  dot(ctx, 91, 54, 4, rose);
  shape(ctx, 'M45 55 Q57 63 70 54 M55 49 l1 -1 M62 48 l1 1', null, ink, 1.75);
  shape(ctx, 'M27 70 Q56 81 89 68 L87 77 Q53 88 30 78Z', red);
  shape(ctx, 'M70 79 L82 77 Q80 92 84 95 L75 91 L70 95 Q67 87 70 79Z', red, ink, 1.65);
  shape(ctx, 'M29 89 Q31 99 41 102 M90 88 Q88 96 82 101 M20 101 l5 -2 M94 101 l-5 -2', null, ink, 1.45);
}

function fox(ctx) {
  const { paper, rust, plum, gold } = colors;
  shape(ctx, 'M74 102 C105 107 113 90 102 71 C126 78 135 94 124 108 C111 123 87 119 72 115Z', rust);
  shape(ctx, 'M102 71 Q127 78 129 96 Q119 97 111 91 Q108 81 102 71Z', paper);
  shape(ctx, 'M42 66 Q24 79 30 102 Q35 117 68 116 Q95 117 95 102 Q94 80 78 66Z', rust);
  shape(ctx, 'M52 79 Q40 89 43 101 Q49 111 67 110 Q78 104 71 92Z', paper, null);
  shape(ctx, 'M29 44 Q22 28 23 11 Q41 12 52 25 Q64 21 77 28 Q86 15 101 12 Q104 31 97 46 Q103 57 100 65 Q94 81 69 85 Q42 84 24 70 L13 57 Q23 55 29 44Z', rust);
  shape(ctx, 'M28 18 Q38 20 45 30 L34 38 Z M95 19 L91 37 L83 31 Q87 24 95 19Z', plum, null);
  shape(ctx, 'M16 57 Q32 55 42 62 Q49 69 62 69 Q78 58 100 57 Q102 76 75 84 Q48 88 24 71Z', paper, null);
  shape(ctx, 'M13 57 Q24 56 27 60 Q26 66 21 68Z', plum, null);
  shape(ctx, 'M44 49 Q48 45 52 50 M77 51 Q82 47 86 51 M32 69 Q38 74 43 71', null, plum, 2);
  shape(ctx, 'M40 82 Q63 95 85 83 L83 91 Q56 104 38 91Z', gold);
  shape(ctx, 'M61 91 L67 114 L84 113 L78 91Z', '#b47a3e', ink, 1.6);
  shape(ctx, 'M66 103 Q74 106 81 101 M37 109 Q41 112 47 112', null, ink, 1.4);
}

function scene(ctx) {
  shape(ctx, 'M9 129 Q37 101 81 105 T160 106 Q220 115 286 102 L293 149 Q239 150 184 156 T71 153 Q32 151 9 141Z', '#d9dbab', null);
  shape(ctx, 'M12 133 Q58 125 114 132 T231 136 L288 129 M159 149 Q186 147 205 146 M39 144 l34 1', null, '#a8af78', 1.1);
  shape(ctx, 'M211 105 L216 38 L222 37 L219 105Z', '#b48c4c', ink, 1.5);
  shape(ctx, 'M197 35 L247 29 L259 39 L248 49 L197 53 L203 44Z', '#efe4b7', ink, 1.75);
  shape(ctx, 'M216 43 l24 -3 m-5 -4 l5 4 l-4 5', null, ink, 1.4);
  shape(ctx, 'M34 125 q-3 -8 -7 -9 m6 8 q4 -8 8 -7 M265 119 q-4 -9 -8 -10 m8 10 q2 -7 6 -8 M163 139 l4 -4 m1 4 l2 -3', null, '#718647', 1.5);
  shape(ctx, 'M68 31 q7 -6 12 0 q5 -6 11 -3 M169 19 q6 -6 11 0 q5 -6 10 -3', null, '#8c915b', 1.35);
  ctx.save();
  ctx.translate(32, 28);
  ctx.scale(.94, .94);
  frog(ctx);
  ctx.restore();
  ctx.save();
  ctx.translate(120, 24);
  ctx.scale(.89, .89);
  fox(ctx);
  ctx.restore();
}

export function drawIllustrations(container) {
  for (const canvas of container.querySelectorAll('canvas[data-character]')) {
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;
    const character = canvas.dataset.character;
    ctx.save();
    ctx.scale(2, 2);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (character === 'trail') {
      scene(ctx);
    } else {
      shape(ctx, 'M11 119 Q44 107 100 113 Q139 116 130 123 Q103 134 35 129 Q6 127 11 119Z', '#6e67302a', null);
      ctx.translate(character === 'pip' ? 16 : 4, character === 'pip' ? 13 : 5);
      (character === 'pip' ? frog : fox)(ctx);
    }
    ctx.restore();
  }
}
