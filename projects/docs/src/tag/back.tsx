import { press } from '../press'

export const Back = () => (
        <button className="ax-back" type="button" onClick={press.unzoom}>
                もとの大きさに戻す
        </button>
)
