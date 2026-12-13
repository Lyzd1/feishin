import isElectron from 'is-electron';
import { useMemo } from 'react';

import { HotkeyItem, useHotkeys } from '/@/renderer/hooks/use-hotkeys';
import { useHotkeyBindings } from '/@/renderer/store';

const api = isElectron() ? window.api.desktopLyrics : null;

// Global bindings are registered by the main process; only in-app bindings run here.
export const useToggleDesktopLyricsHotkey = () => {
    const binding = useHotkeyBindings().toggleDesktopLyrics;

    useHotkeys(
        useMemo<HotkeyItem[]>(
            () =>
                api && binding.hotkey && !binding.isGlobal
                    ? [[binding.hotkey, () => void api.toggle()]]
                    : [],
            [binding.hotkey, binding.isGlobal],
        ),
    );
};
