import { SQUARE } from '@ai-ax/client-db-share'

interface Step {
        type: string
        dx?: number
        dy?: number
}

const _KEEP = 0.998

const _SLOW = 0.1

const _FAST = 4

const _PAUSE = 100

const _stepOf = (isWide: boolean, far: number): Step => (isWide ? { type: 'slide', dx: far } : { type: 'scroll', dy: far })

export const createRoll = () => {
        let _turn = [0, 0]
        let _speed = 0
        let _last = 0
        let _rest = 0
        let _isWide = false
        return {
                turn(dx: number, dy: number, isWide: boolean): Step | null {
                        const [_x, _y] = [_turn[0] + dx + (isWide ? dy : 0), _turn[1] + (isWide ? 0 : dy)]
                        const _isFar = Math.max(Math.abs(_x), Math.abs(_y)) >= SQUARE * 3
                        _turn = _isFar ? [0, 0] : [_x, _y]
                        return _isFar ? { type: 'wheel', dx: _x, dy: _y } : null
                },
                start(now: number) {
                        const _isMoving = _speed !== 0
                        _speed = _rest = 0
                        _last = now
                        return _isMoving
                },
                move(from: number[], x: number, y: number, now: number): [next: number[], step: Step | null] {
                        const [_dx, _dy] = [from[0] - x, from[1] - y]
                        const _isSide = Math.abs(_dx) > Math.abs(_dy)
                        const _steps = Math.trunc((_isSide ? _dx : _dy) / SQUARE)
                        if (_steps === 0) return [from, null]
                        _speed = Math.max(-_FAST, Math.min(_FAST, (_steps * SQUARE) / Math.max(now - _last, 1)))
                        _isWide = _isSide
                        _last = now
                        return [[_isSide ? from[0] - _steps * SQUARE : x, _isSide ? y : from[1] - _steps * SQUARE, 1], _stepOf(_isSide, _steps)]
                },
                next(now: number): Step | null {
                        const _time = Math.max(now - _last, 0)
                        if (Math.abs(_speed) < _SLOW || _time > _PAUSE) _speed = 0
                        if (_speed === 0) return null
                        const _steps = Math.trunc((_rest + _speed * _time) / SQUARE)
                        _rest += _speed * _time - _steps * SQUARE
                        _speed *= _KEEP ** _time
                        _last = now
                        return _stepOf(_isWide, _steps)
                },
        }
}
