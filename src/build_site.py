# Turns the built pocket-cafe.html into the site's index.html: adds the home-screen icons and the offline service worker.
s = open('pocket-cafe.html').read()
s = s.replace('</style>\n</head>', '</style>\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icon-180.png">\n<link rel="icon" type="image/png" href="icon-192.png">\n</head>', 1)
i = s.rindex('</body>')
s = s[:i] + "<script>if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});</script>\n" + s[i:]
open('../index.html', 'w').write(s); print(len(s))
