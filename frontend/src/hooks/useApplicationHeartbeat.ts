import { useEffect, useState } from 'react'
import { apiFetch } from '../utils/api'

const HEARTBEAT_INTERVAL = 15_000
const RECONNECT_INTERVAL = 3_000
const REQUEST_TIMEOUT = 5_000
const FAILURE_THRESHOLD = 2

export function useApplicationHeartbeat() {
    const [disconnected, setDisconnected] =
        useState(false)

    useEffect(() => {
        if (window.location.port !== '8080') {
            return
        }

        let disposed = false

        let consecutiveFailures = 0

        let connectionLost = false

        let timer: number | undefined

        let controller: AbortController | null = null

        function scheduleHeartbeat() {
            if (disposed) {
                return
            }

            timer = window.setTimeout(
                () => void sendHeartbeat(),
                connectionLost
                    ? RECONNECT_INTERVAL
                    : HEARTBEAT_INTERVAL
            )
        }

        async function sendHeartbeat() {
            if (disposed || controller !== null) {
                return
            }

            window.clearTimeout(timer)

            controller = new AbortController()

            const requestTimeout =
                window.setTimeout(
                    () => controller?.abort(),
                    REQUEST_TIMEOUT
                )

            try {
                const response =
                    await apiFetch(
                        '/api/lifecycle/heartbeat',
                        {
                            method: 'POST',
                            signal: controller.signal,
                            cache: 'no-store',
                        }
                    )

                if (response.status !== 204) {
                    throw new Error(
                        `Heartbeat failed (${response.status}).`
                    )
                }

                if (disposed) {
                    return
                }

                consecutiveFailures = 0

                if (connectionLost) {
                    connectionLost = false
                    setDisconnected(false)
                }
            } catch {
                if (disposed) {
                    return
                }

                consecutiveFailures += 1

                if (
                    !connectionLost &&
                    consecutiveFailures >=
                        FAILURE_THRESHOLD
                ) {
                    connectionLost = true
                    setDisconnected(true)
                }
            } finally {
                window.clearTimeout(requestTimeout)

                controller = null

                scheduleHeartbeat()
            }
        }

        function handleVisibilityChange() {
            if (
                document.visibilityState ===
                'visible'
            ) {
                void sendHeartbeat()
            }
        }

        void sendHeartbeat()

        document.addEventListener(
            'visibilitychange',
            handleVisibilityChange
        )

        window.addEventListener(
            'pageshow',
            handleVisibilityChange
        )

        window.addEventListener(
            'focus',
            handleVisibilityChange
        )

        return () => {
            disposed = true

            window.clearTimeout(timer)

            controller?.abort()

            document.removeEventListener(
                'visibilitychange',
                handleVisibilityChange
            )

            window.removeEventListener(
                'pageshow',
                handleVisibilityChange
            )

            window.removeEventListener(
                'focus',
                handleVisibilityChange
            )
        }
    }, [])

    return disconnected
}