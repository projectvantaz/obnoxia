export default function Home() {
  return (
    <pre style={{ padding: 24, fontFamily: "monospace", color: "#e4e4ea", background: "#0a0a0d" }}>
obnoxia.lol

Endpoints:
  /vapeui/raw      → vapeui.txt
  /vapeui/raw.lua  → vapeui.txt
  /universal/raw   → universal.txt
  /universal/raw.lua → universal.txt

Raw URLs for loadstring:
  loadstring(game:HttpGet("https://obnoxia.lol/vapeui/raw"))()
  loadstring(game:HttpGet("https://obnoxia.lol/universal/raw"))()
</pre>
  );
}