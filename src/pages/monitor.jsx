function monitor() {
  return (
    <>
      <title>Monitor</title>
      <iframe 
        src="https://grafana.mirror.nekoha.moe/public-dashboards/66265f7897fc4203b46d54e30fd2a594?from=now-6h&to=now&timezone=browser&kiosk=tv" 
        style={{
          width: '100%',
          height: '100vh',
          border: 'none',
          display: 'block'
        }}
      />
    </>
  )
}
export default monitor