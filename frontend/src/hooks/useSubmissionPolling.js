import { useEffect, useRef } from 'react'
import { getSubmission } from '../api/submissions'
import { getApiError } from '../api/axios'

const terminalStatuses = new Set([
  'accepted',
  'wrong_answer',
  'runtime_error',
  'time_limit_exceeded',
  'no_test_cases',
  'judge_error',
])

export function isTerminalSubmissionStatus(status) {
  return terminalStatuses.has(status)
}

export default function useSubmissionPolling(submission, onUpdate, onError) {
  const updateRef = useRef(onUpdate)
  const errorRef = useRef(onError)

  useEffect(() => {
    updateRef.current = onUpdate
    errorRef.current = onError
  }, [onUpdate, onError])

  useEffect(() => {
    if (!submission?.id || isTerminalSubmissionStatus(submission.status)) return undefined

    let active = true
    let timer

    const poll = async () => {
      try {
        const { data } = await getSubmission(submission.id)
        if (!active) return
        updateRef.current(data)
        if (!isTerminalSubmissionStatus(data.status)) {
          timer = window.setTimeout(poll, 1500)
        }
      } catch (error) {
        if (active) errorRef.current(getApiError(error, 'Could not refresh submission'))
      }
    }

    timer = window.setTimeout(poll, 1000)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [submission?.id, submission?.status])
}
