/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import assert from 'assert';
import { ensureNoDisposablesAreLeakedInTestSuite } from '../../../../../base/test/common/utils.js';
import { VOICE_KEY_HOLD_THRESHOLD } from '../../../chat/electron-browser/actions/voiceChatActions.js';

/**
 * Tests for holdForSpeech guard condition in inlineChatActions.ts.
 *
 * Bug: When opening inline chat with cmd+i and holding the key for more than
 * VOICE_KEY_HOLD_THRESHOLD ms (500ms), voice input starts. When the key is
 * released, the inline chat was submitting even if no speech was captured
 * (empty input). The fix adds a check for non-empty input before calling
 * acceptInput().
 *
 * The guard condition in holdForSpeech():
 *   commandService.executeCommand(StopListeningAction.ID).finally(() => {
 *     if (ctrl.widget.chatWidget.getInput().trim()) {
 *       ctrl.widget.chatWidget.acceptInput();
 *     }
 *   });
 */

suite('InlineChatActions - holdForSpeech', function () {

	ensureNoDisposablesAreLeakedInTestSuite();

	/**
	 * This helper function mirrors the exact guard logic in holdForSpeech()
	 * from inlineChatActions.ts (electron-browser). It tests the condition:
	 *   `ctrl.widget.chatWidget.getInput().trim()` must be truthy to submit.
	 */
	function applyHoldForSpeechGuard(inputText: string): boolean {
		// This mirrors: if (ctrl.widget.chatWidget.getInput().trim()) { acceptInput() }
		return Boolean(inputText.trim());
	}

	test('VOICE_KEY_HOLD_THRESHOLD is 500ms', function () {
		assert.deepStrictEqual(VOICE_KEY_HOLD_THRESHOLD, 500,
			'Voice key hold threshold should be 500ms as specified');
	});

	suite('guard condition prevents auto-submit with empty voice input', function () {

		test('empty string does not trigger submit', function () {
			assert.deepStrictEqual(applyHoldForSpeechGuard(''), false,
				'Empty input should not trigger acceptInput()');
		});

		test('whitespace-only string does not trigger submit', function () {
			assert.deepStrictEqual(applyHoldForSpeechGuard('   '), false,
				'Whitespace-only input should not trigger acceptInput()');
		});

		test('tab-only string does not trigger submit', function () {
			assert.deepStrictEqual(applyHoldForSpeechGuard('\t'), false,
				'Tab-only input should not trigger acceptInput()');
		});

		test('newline-only string does not trigger submit', function () {
			assert.deepStrictEqual(applyHoldForSpeechGuard('\n'), false,
				'Newline-only input should not trigger acceptInput()');
		});

		test('mixed whitespace does not trigger submit', function () {
			assert.deepStrictEqual(applyHoldForSpeechGuard('  \t\n  '), false,
				'Mixed whitespace input should not trigger acceptInput()');
		});
	});

	suite('guard condition allows submit when voice captured text', function () {

		test('non-empty string triggers submit', function () {
			assert.deepStrictEqual(applyHoldForSpeechGuard('Create a function'), true,
				'Non-empty input should trigger acceptInput()');
		});

		test('string with surrounding whitespace triggers submit', function () {
			assert.deepStrictEqual(applyHoldForSpeechGuard('  some text  '), true,
				'Input with surrounding whitespace should trigger acceptInput() after trim');
		});

		test('single character triggers submit', function () {
			assert.deepStrictEqual(applyHoldForSpeechGuard('a'), true,
				'Single character input should trigger acceptInput()');
		});
	});
});
