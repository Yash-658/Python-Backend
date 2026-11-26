import unittest
from unittest.mock import patch

from app.services.execution_result import ExecutionResult
from app.services.judge_service import judge_submission


class JudgeSubmissionTests(unittest.TestCase):
    @patch("app.services.judge_service.judge_test_case")
    def test_preserves_error_from_first_failed_test_case(self, judge_test_case):
        error_message = "Traceback (most recent call last): ..."
        judge_test_case.return_value = ExecutionResult(
            status="runtime_error",
            output="",
            error=error_message
        )

        result = judge_submission("raise RuntimeError()", [object()])

        self.assertEqual(result.status, "runtime_error")
        self.assertEqual(result.error_message, error_message)


if __name__ == "__main__":
    unittest.main()
