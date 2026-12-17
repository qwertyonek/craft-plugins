#!/usr/bin/env python3
"""Validate CraftPlugins manifests against the Cargo workspace."""

import json
import re
import sys
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main() -> int:
    workspace = tomllib.loads((ROOT / "Cargo.toml").read_text(encoding="utf-8"))
    version = workspace["workspace"]["package"]["version"]
    plugin_dirs = sorted(p for p in (ROOT / "plugins").iterdir() if (p / "Cargo.toml").is_file())
    if not plugin_dirs:
        print("No plugins found", file=sys.stderr)
        return 1

    manifest_ids: set[str] = set()
    for plugin_dir in plugin_dirs:
        cargo = tomllib.loads((plugin_dir / "Cargo.toml").read_text(encoding="utf-8"))
        package = cargo["package"]
        if package.get("version") != {"workspace": True}:
            raise ValueError(f"{package['name']}: version must use workspace.package")

        source = (plugin_dir / "src" / "lib.rs").read_text(encoding="utf-8")
        match = re.search(r'const MANIFEST: &str = r#"(.*?)"#;', source, re.S)
        if not match:
            raise ValueError(f"{package['name']}: embedded MANIFEST not found")
        manifest = json.loads(match.group(1))
        if manifest.get("api") != 1:
            raise ValueError(f"{package['name']}: unsupported manifest API")
        if manifest.get("version") != version:
            raise ValueError(
                f"{package['name']}: manifest {manifest.get('version')} != workspace {version}"
            )
        manifest_id = manifest.get("id")
        if not manifest_id or manifest_id in manifest_ids:
            raise ValueError(f"{package['name']}: duplicate or missing manifest id {manifest_id!r}")
        manifest_ids.add(manifest_id)

        param_ids = [param["id"] for param in manifest.get("params", [])]
        if len(param_ids) != len(set(param_ids)):
            raise ValueError(f"{package['name']}: duplicate parameter id")

    print(f"Verified {len(plugin_dirs)} plugin manifests at suite version {version}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (OSError, ValueError, KeyError, tomllib.TOMLDecodeError) as exc:
        print(f"Manifest verification failed: {exc}", file=sys.stderr)
        raise SystemExit(1)
