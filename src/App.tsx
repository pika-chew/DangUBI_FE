export function App() {
  return (
    <main className="app-shell" aria-labelledby="app-title">
      <img src={`${import.meta.env.BASE_URL}icons/app-192.png`} width="64" height="64" alt="" />
      <h1 id="app-title">당보유</h1>
    </main>
  )
}
