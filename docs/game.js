const loader = document.getElementById('loading')
    function recovery() {
      if (!loader.isConnected) return
      let b = document.createElement('button')
      b.textContent = '用兼容模式进入小镇'
      b.style.marginTop = '20px'
      b.onclick = () => {
        const link = new URL(location.href)
        link.searchParams.set('mode', 'soft')
        link.searchParams.set('v', '10')
        location.replace(link)
      }
      loader.replaceChildren('正在等待雪镇的灯亮起', b)
    }
    const timer = setTimeout(recovery, 22000)
    import('./town.js')
      .catch((e) => {
        console.error(e)
        recovery()
      })
      .finally(() => clearTimeout(timer))
