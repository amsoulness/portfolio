(() => {
  'use strict'

  const storageKey = 'aslns-ourspace-keepsakes-v1'
  const defaults = [
    { id: 'k-01', date: '13 September 2026', heading: 'Where Our Little Space Began', description: 'A quiet promise to keep our favorite moments, letters, and gentle days safe together.' },
    { id: 'k-02', date: 'Late Evening Note', heading: 'The Comfort of Your Voice', description: 'Even after the longest day, hearing from you makes everything feel calm and possible.' },
  ]
  const nativeGet = Storage.prototype.getItem
  const nativeSet = Storage.prototype.setItem
  const statusEl = document.getElementById('keepsake-save-status')
  const submitEl = document.getElementById('keepsake-submit-btn')
  let revision = null
  let ready = false
  let writing = Promise.resolve()

  const setStatus = (text) => {
    if (statusEl) statusEl.textContent = text
  }
  const parseItems = (raw) => {
    try {
      const items = JSON.parse(raw)
      if (!Array.isArray(items) || items.length > 100) return null
      return items
    } catch {
      return null
    }
  }

  if (submitEl) submitEl.disabled = true
  setStatus('SYNCING SHARED KEEPSAKE…')

  Storage.prototype.setItem = function (key, value) {
    nativeSet.call(this, key, value)
    if (this !== window.localStorage || key !== storageKey || !ready) return

    const items = parseItems(String(value))
    if (!items) {
      setStatus('NOT SYNCED · INVALID ENTRIES')
      return
    }
    setStatus('SAVING TO SHARED SPACE…')
    writing = writing.then(async () => {
      const response = await fetch('/api/private-keepsakes', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, revision }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.error || 'Save failed')
      revision = result.revision
      setStatus('SAVED TO SHARED SPACE')
    }).catch((error) => {
      setStatus(error.message.includes('Reload') ? 'UPDATED ELSEWHERE · RELOAD TO SYNC' : 'NOT SYNCED · CHECK CONNECTION')
    })
  }

  fetch('/api/private-keepsakes', { credentials: 'same-origin', cache: 'no-store' })
    .then(async (response) => {
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.error || 'Could not load saved entries')
      revision = result.revision || null
      const localItems = parseItems(nativeGet.call(window.localStorage, storageKey))
      const serverItems = Array.isArray(result.items) ? result.items : null

      if (serverItems) {
        const serverJson = JSON.stringify(serverItems)
        const localJson = JSON.stringify(localItems)
        if (serverJson !== localJson) {
          nativeSet.call(window.localStorage, storageKey, serverJson)
          if (sessionStorage.getItem('aslns-keepsake-sync-reload') !== '1') {
            sessionStorage.setItem('aslns-keepsake-sync-reload', '1')
            location.reload()
            return
          }
        }
        sessionStorage.removeItem('aslns-keepsake-sync-reload')
        ready = true
        setStatus('SAVED TO SHARED SPACE')
      } else {
        // On the first sync, preserve this browser's saved list before using the page defaults.
        const itemsToKeep = localItems || result.defaults || defaults
        ready = true
        setStatus(localItems ? 'MIGRATING BROWSER SAVES…' : 'SAVING SHARED KEEPSAKE…')
        window.localStorage.setItem(storageKey, JSON.stringify(itemsToKeep))
      }
      if (submitEl) submitEl.disabled = false
    })
    .catch((error) => {
      ready = true
      if (submitEl) submitEl.disabled = false
      setStatus(error.message.includes('Unlock') ? 'UNLOCK AGAIN TO SYNC' : 'OFFLINE · SAVES STAY ON THIS DEVICE')
    })
})()
