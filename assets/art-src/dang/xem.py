"""python3 -B xem.py out.png [zoom] [names…]: look at the figures."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
from dang import W, H
import vai
z = int(sys.argv[2]) if len(sys.argv) > 2 else 4
names = sys.argv[3:]
people = [f for f in vai.PEOPLE if not names or f.__name__ in names]
cols = [('truoc', 'dung', 0), ('ben', 'dung', 0), ('sau', 'dung', 0), ('truoc', 'di', 0), ('truoc', 'di', 2), ('ben', 'di', 0), ('ben', 'di', 1), ('ben', 'di', 2), ('truoc', 'lam', 0), ('truoc', 'vui', 1), ('truoc', 'so', 0), ('truoc', 'ngoi', 0), ('ben', 'ngoi', 0)]
out = Image.new('RGBA', (W * len(cols), H * len(people)), '#6f8a5e')
for r, f in enumerate(people):
    for c, a in enumerate(cols):
        out.alpha_composite(f(*a).image(), (c * W, r * H))
out.resize((out.width * z, out.height * z), 0).convert('RGB').save(sys.argv[1])
