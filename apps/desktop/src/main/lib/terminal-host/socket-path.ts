/**
 * Terminal host socket path resolution.
 *
 * On macOS/Linux the daemon listens on a Unix domain socket inside the
 * superset home directory. Windows cannot bind a Unix socket path
 * (listen EACCES), so we use a named pipe instead. Named pipes live in a
 * machine-global namespace and never appear on the filesystem, so the
 * name is scoped by username and SUPERSET_DIR_NAME (which varies per
 * worktree) to avoid collisions, and existence checks must fall through
 * to a connect() attempt rather than fs.existsSync().
 */

import { existsSync } from "node:fs";
import { homedir, userInfo } from "node:os";
import { join } from "node:path";
import { SUPERSET_DIR_NAME } from "shared/constants";

const WINDOWS_PIPE_PREFIX = "\\\\.\\pipe\\";

function sanitizePipeSegment(segment: string): string {
	return segment.replace(/[^a-zA-Z0-9._-]/g, "_");
}

export function isWindowsPipePath(socketPath: string): boolean {
	return socketPath.startsWith(WINDOWS_PIPE_PREFIX);
}

export function getTerminalHostSocketPath(): string {
	if (process.platform === "win32") {
		let user = "user";
		try {
			user = userInfo().username;
		} catch {
			// Fall back to a generic segment; dir name still scopes the pipe.
		}
		const scope = sanitizePipeSegment(`${SUPERSET_DIR_NAME}-${user}`);
		return `${WINDOWS_PIPE_PREFIX}${scope}-terminal-host`;
	}
	return join(homedir(), SUPERSET_DIR_NAME, "terminal-host.sock");
}

/**
 * Whether the socket *may* be live. For Unix sockets this is a cheap
 * filesystem check; for named pipes there is no safe fs probe, so this
 * returns true and callers must rely on a connect() attempt (connecting
 * to a nonexistent pipe fails immediately with ENOENT).
 */
export function socketPathMayExist(socketPath: string): boolean {
	if (isWindowsPipePath(socketPath)) return true;
	return existsSync(socketPath);
}
