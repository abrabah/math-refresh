# Counts the words of prose in a lesson (no maths, code, tags or tables). Usage: python3 scripts/prose-words.py <file.svx>
import re,sys
s=open(sys.argv[1]).read()
s=re.sub(r'^---[\s\S]*?---','',s)
s=re.sub(r'<script>[\s\S]*?</script>','',s)
s=re.sub(r'```[\s\S]*?```','',s)
s=re.sub(r'\$`[^`]*`\$','X',s)
s=re.sub(r'<[^>]*>','',s)
s=re.sub(r'^\|.*$','',s,flags=re.M)
print(len(s.split()))
