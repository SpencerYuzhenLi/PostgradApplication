interface ApiError {
    message?: string
}

export function apiFetch(
    path: string,
    init: RequestInit = {}
) {
    return fetch(path, init)
}

export async function getResponseError(
    response: Response
): Promise<string> {
    try {
        const error =
            await response.json() as ApiError

        if (error.message) {
            return error.message
        }
    } catch {
        // Response had no usable JSON body.
    }

    return `Request failed (${response.status}).`
}