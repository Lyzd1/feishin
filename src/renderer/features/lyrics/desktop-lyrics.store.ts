import type { DesktopLyricsState } from '/@/shared/types/desktop-lyrics';

import { createWithEqualityFn } from 'zustand/traditional';

type DesktopLyricsStoreState = DesktopLyricsState & {
    // True once restore() has delivered the inherited state for this session.
    restored: boolean;
};

export const useDesktopLyricsState = createWithEqualityFn<DesktopLyricsStoreState>(() => ({
    locked: false,
    open: false,
    restored: false,
    revision: -1,
    wayland: false,
}));

export const setDesktopLyricsRestored = (restored: boolean) => {
    useDesktopLyricsState.setState({ restored });
};

export const updateDesktopLyricsState = (state: DesktopLyricsState) => {
    if (state.revision >= useDesktopLyricsState.getState().revision) {
        useDesktopLyricsState.setState(state);
    }
};
