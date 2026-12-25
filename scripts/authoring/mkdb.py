#!/usr/bin/env python3
import sys, json, subprocess, tempfile
from pathlib import Path

DB = {
    "students": {"cols": ["id", "name", "city", "age"], "rows": [[1, "Sara", "Cairo", 20], [2, "Omar", "Giza", 22], [3, "Lina", "Cairo", 19], [4, "Adam", "Aswan", 25], [5, "Mona", "Giza", 21]]},
    "grades": {"cols": ["student_id", "course", "score"], "rows": [[1, "math", 90], [1, "art", 70], [2, "math", 60], [3, "art", 85], [4, "math", 78], [9, "math", 50]]},
}

s = Path(sys.argv[1]).read_text()
s = s.replace('{{DB}}', json.dumps(DB))
with tempfile.NamedTemporaryFile('w', suffix='.txt', delete=False) as tf:
    tf.write(s)
    tmp_path = tf.name

try:
    subprocess.run([sys.executable, str(Path(__file__).with_name('mk.py')), tmp_path], check=True)
finally:
    Path(tmp_path).unlink(missing_ok=True)
