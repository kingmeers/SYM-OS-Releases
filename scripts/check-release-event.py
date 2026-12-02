#!/usr/bin/env python3
"""Only selected native release events may start publication; reconciliation is unchanged."""
import json
import os
from pathlib import Path


def selection(event_name, event, catalog):
    if event_name != 'release':
        return True, 'reconciliation_event'
    tag = event.get('release', {}).get('tag_name', '')
    if isinstance(tag, str) and tag.lower().startswith('plugins-'):
        return False, 'plugin_release_event'
    latest = catalog.get('latest', {})
    versions = [latest.get('preview'), latest.get('windows_preview')]
    versions = [v for v in versions if isinstance(v, str) and v]
    if not versions:
        raise ValueError('Release catalogue has no preview selection')
    # Match exact approved tags only. A similarly named release must not publish
    # the previously selected version while its own catalogue review is pending.
    return (True, 'selected_release_event') if tag in {'v' + v for v in versions} | set(versions) else (False, 'unselected_release_event')


def main():
    event_name = os.environ['GITHUB_EVENT_NAME']
    event = json.loads(Path(os.environ['GITHUB_EVENT_PATH']).read_text()) if event_name == 'release' else {}
    catalog = json.loads(Path('releases.json').read_text()) if event_name == 'release' else {}
    publish, reason = selection(event_name, event, catalog)
    with Path(os.environ['GITHUB_OUTPUT']).open('a') as out:
        out.write('publish=' + str(publish).lower() + '\n')
        out.write('reason=' + reason + '\n')
    print(json.dumps({'publicationRequested': publish, 'reason': reason}))
    if not publish:
        print('No publication attempted. The reviewed catalogue push or scheduled reconciliation will select a release when ready.')


if __name__ == '__main__':
    main()
