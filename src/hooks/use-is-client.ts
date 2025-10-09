"use client"

import * as React from "react"

/**
 * A custom hook that returns `true` only after the component has mounted on the client.
 * This is useful to gate functionality that should only run in the browser (e.g., accessing `window` or `sessionStorage`).
 */
export function useIsClient() {
  const [isClient, setIsClient] = React.useState(false)

  React.useEffect(() => {
    setIsClient(true)
  }, [])

  return isClient
}
