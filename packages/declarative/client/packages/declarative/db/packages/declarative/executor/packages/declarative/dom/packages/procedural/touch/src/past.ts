type Step = Record<string, any>

const _PAUSE = 700

export const createPast = () => {
        let _sides: Step[][] = [[], []]
        let _at = 0
        let _away = 0
        return {
                push(now: Step, at: number) {
                        const _isPart = at > 0 && at - _at < _PAUSE && _sides[0].length > 0
                        _sides = [_isPart ? _sides[0] : [..._sides[0], now], []]
                        _at = at
                        _away = 0
                },
                turn(side: number, now: Step): Step | null {
                        const _isAway = side === 1 && _away > 0
                        const _found = _isAway ? null : (_sides[side].pop() ?? null)
                        if (_found) _sides[1 - side].push(now)
                        if (_isAway || (!_found && side === 0)) _away += _isAway ? -1 : 1
                        _at = 0
                        return _found
                },
                moved(by: (step: Step) => Step) {
                        _sides = _sides.map((side) => side.map(by))
                        _at = 0
                },
                settle() {
                        _sides = [[], _sides[1]]
                        _at = 0
                },
                clear() {
                        _sides = [[], []]
                        _at = _away = 0
                },
        }
}
