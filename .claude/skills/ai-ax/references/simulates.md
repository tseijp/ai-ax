# DST の規則と状態空間 (安全性の定性化)

コードから生成した file。直接は編集しない。

`coverages.md` の命令と 1 行ずつ対応する。右の列はコードから取った根拠で、「判定なし」は機械でまだ確かめていない命令。

## 不正利用の防御

| 命令 | 規則 |
| --- | --- |
| 他人の file、room (Durable Object instance)、公開 link を、所有者の他は write できないようにしてください | 規則 10 個: endpoint room、endpoint hook、endpoint said、endpoint open、service の状態空間 fence、service の状態空間 link、service の状態空間 guest、database writer、file 一覧の操作 race、公開した page race |
| 所有者と、所有者が公開した範囲の外へ、data と secret を出さないでください | 規則 8 個: endpoint page、endpoint shut、service の状態空間 fence、公開した page clean、公開した page image、公開した page shut、file 一覧の操作 shut、公開 form の回答 shut |
| 境界条件を決めるコード (request handler、Durable Object の class、公開の read と write) は小さく保ってください | 判定なし |
| 確定した入力と保存した data は、誰の操作でも fault でも消えないようにしてください | 規則 28 個: database kept、database durable、database lost、service の状態空間 done、service の状態空間 durable、service の状態空間 back、service の状態空間 woken、service の状態空間 both、service の状態空間 two、文字の入力 held、文字の入力 kept、値の書き込み typed、値の書き込み alone、値の書き込み other、列と記入欄の取り消し far、列と記入欄の取り消し kept、列と記入欄の取り消し again、2 人の配置の取り消し kept、2 人の配置の取り消し said、2 人の配置の取り消し mine、file 一覧の操作 calm、file 一覧の操作 kept、file 一覧の操作 empty、公開 form の回答 once、公開 form の回答 own、公開 form の回答 clean、大きい database open、大きい database edit |
| 保存した data は、reopen の後も、replica の間の同期の後も、同じ中身に収束するようにしてください | 規則 32 個: database intact、database half、database both、database undo、database round、database view、database batch、service の状態空間 half、service の状態空間 near、service の状態空間 copy、service の状態空間 pair、service の状態空間 refs、service の状態空間 undo、service の状態空間 redo、service の状態空間 intact、列と記入欄の取り消し undo、列と記入欄の取り消し half、列と記入欄の取り消し gone、列と記入欄の取り消し named、表の操作 undo、表の操作 shown、配置の操作 half、配置の操作 tidy、配置の操作 leaf、2 人の配置の取り消し half、2 人の配置の取り消し sound、2 人の配置の取り消し back、file 一覧の操作 shelf、file 一覧の操作 undo、公開 form の回答 saved、公開した page fault、大きい database fault |
| 規則を文で追加しただけで終えず、他人の id、偽造した署名、偽造した header、公開 link、fail する storage を実際の入力として送る攻撃を simulation で実行し、違反が 1 件も無いことを確かめてください | 規則 6 個: endpoint room、endpoint said、file 一覧の操作 kept、公開 form の回答 once、公開した page fault、大きい database fault |

## 暴走の防御

| 命令 | 規則 |
| --- | --- |
| Durable Object の側に setTimeout、setInterval、setAlarm を置かないでください | 規則 1 個: service の状態空間 still |
| 到達できない server への reconnect を、client が固定の間隔で繰り返さないようにしてください | 規則 5 個: reconnect calm、reconnect quick、reconnect back、reconnect shut、service の状態空間 back |
| Durable Object の hibernation を、library が妨げないようにしてください | 規則 2 個: service の状態空間 still、service の状態空間 woken |
| compile した program と LLM の対話は、必ず有限の step で停止するようにしてください | 判定なし |
| 1 つの操作が、次の操作を自動で起動する feedback loop を作らないでください | 規則 8 個: service の状態空間 once、service の状態空間 vain、database count、chat の操作 shut、chat の操作 halt、chat の操作 aloud、chat の操作 ear、公開 form の回答 once |
| 停止することをコードを読んで確かめたと言わず、virtual clock を 1 時間以上進めて call の回数を計測し、上限を超える seed が 1 つでもあれば公開しないでください | 規則 2 個: reconnect calm、reconnect shut |

## database の状態空間の規則

| axis | 規則 |
| --- | --- |
| open | 開いた database は、必ず読める |
| half | 断られた入力は、何も変えない |
| said | 断られた理由は、sqlite の内部の文ではない |
| kept | 受け付けた入力の値は、table に有る |
| dated | 足した行の作成と更新、値が変わった行の更新は入力の時刻になり、有った行の作成は変わらない |
| lined | 列を足す、消す、名前を変えると、足した列は指定した列の前に入り、他の列の並び順は変わらない |
| batch | まとめて送った変更は、1 つずつ送った結果と同じになる |
| undo | 取り消すと編集の前と、やり直すと編集の後と一致する |
| round | 続けて取り消してから同じ数だけやり直すと、元と一致する。取り消した後に新しく編集したら、やり直しは何もしない |
| two | 自分の編集を取り消しても、相手の編集は残る |
| both | 同じ cell を 2 人が別々に変えると両方が残り、取り消しとやり直しは自分の変更だけを動かす |
| view | 開いている窓は、同じ条件の SQL の答えと一致する |
| ink | 窓に見えている書式は、保存されている書式と一致する |
| lost | 読み込みに失敗した入力は、何も変えない |
| save | 保存の答えは、store の成否と一致する |
| count | 保存は store に 1 回だけ書き、変更が無ければ書かない |
| durable | 開き直した内容は、最後に保存できた内容と一致する |
| writer | 後から開いた方だけが書け、先の方は断られる |
| intact | database の検査は、ok を返す |

## 状態空間

| use | event |
| --- | --- |
| calm、crowd、long、bulk | none、crash、fault、rival、restart |

## service の状態空間の規則

| axis | 規則 |
| --- | --- |
| done | 受け付けた入力の値は table か layout に有り、名前を変えた後と消した後の参照は付いていく |
| half | 断られた入力は、table と layout を変えない |
| known | 有る item を指した入力は、見つからないとは断られない。公開に関わらない入力は、file を開いていないことを理由に断られない |
| state | 画面の状態は、どの項目も service が宣言した初期値と同じ形を保つ |
| near | 開いている全ての client の tree が、server の tree と一致する |
| pair | layout の page と table は一対一になる |
| home | ホームページは、file に 1 つまで |
| copy | 行と列の写しは、table と一致する |
| refs | 参照は全て、有る page、行、列、item を指す |
| stack | 縦並びは、2 つ以上の item を持つ |
| seat | 記入欄を置いた page に足した列は、layout にも記入欄ができる |
| fence | 自分の file と自分の公開先の外は、読まず、書かず、消さない。隣の人の公開 id を知っていても、自分の file には付けられない |
| link | 公開中の表示と、外から開ける公開物は一致する。消した file や page と、ゴミ箱へ移した file や page の公開は残らない |
| undo | 自分の編集を取り消すと、編集の前と一致する |
| redo | 取り消した編集をやり直すと、編集の後と一致する。取り消した後に編集し直したら、やり直しは何もしない |
| vain | 何も変えなかった入力は、取り消しの 1 段を使わない |
| shelf | file の一覧は store の中身と一致し、pin は有る file を指す |
| both | 同じ文を 2 人が同時に打つと、両方の入力が残る (数値・日付・選択の列は後から書いた値になる) |
| two | 自分の編集を取り消しても相手の編集は残り、相手が編集した後でも自分の取り消しはやり直せる。相手が page や列の名前を変えた後でも、2 人とも取り消すと 2 人の編集の前と一致する |
| open | 開いている行は、他の行の追加と削除や page の改名を取り消した後も、同じ行のまま |
| woken | server が眠っている間も開いていた画面の操作は、server を起こした物でも残る |
| back | 切れていた画面が戻っても、その間に変わった table と layout と file は元に戻らない |
| durable | 開き直した内容は、最後に保存した内容か、その後に画面に出た内容のどれかと一致する |
| once | 変更の無い保存は、store に書かない |
| still | 開いたまま何もしない間は、通信も store の読み書きも 0 回で、server に待ち時間の予約が残らない |
| frame | page を指した入力は、その page の外の table と layout を変えない |
| blind | 値か layout を変えた入力には、その入力専用の判定がある |
| stamp | 更新日時は、値が変わった行だけで今になる |
| guest | form から届いた回答は、公開した後に列や page を改名しても、取り込むと 1 行だけになり、今の列に入る。form に無い列への回答は断る |
| intact | database の検査は、ok を返す |

## endpointの規則

| axis | 規則 |
| --- | --- |
| room | 届く部屋は、login した本人の file の部屋だけ |
| hook | login の要る入口は、本人の名前でだけ動く |
| page | login が無ければ、公開 page と配る file の外は開かない |
| said | 部屋へ渡る依頼は、部屋の名前と内部用の鍵を client の言い値で運ばない |
| shut | 内部用の鍵と secret は、返事に出ない |
| open | 本人の file は、本人なら必ず開く |

## reconnectの規則

| axis | 規則 |
| --- | --- |
| calm | つながらない server を呼ぶ間隔は空いていき、見ている画面は 1 時間に 61 回まで、見ていない画面は 1 時間に 2 回まで |
| quick | つながっていた画面は、1 度切れても 1 秒以内に戻る |
| back | server が直ると、画面か network が戻った時は 1 秒以内に、何もしなくても見ている画面は 61 秒以内に、見ていない画面は 1 時間以内につながる |
| shut | 開けないと断られた file は、その後 1 度も呼ばない |

## 列と記入欄の取り消しの規則

| axis | 規則 |
| --- | --- |
| undo | 列、行、page、記入欄のどの操作も、取り消すと layout と table が操作の前と、やり直すと後と一致する |
| seat | 記入欄のある page に足した列は、どの操作で足しても記入欄ができ、元からある列の置き方は変わらない |
| gone | 消えた列と古い名前を使う item は、どの操作の後にも残らない |
| half | 断った操作は、layout も table も変えない |
| far | 相手が別の操作をした後に自分の操作を取り消しても、自分の操作で作った記入欄の他は、相手が残した記入欄と、相手が置いた文字の項目が全て残り、相手が作った section の中身は変わらない |
| again | 相手が別の操作をした後に自分の操作を取り消してやり直すと、相手の操作の後の layout と table に戻る |
| free | 相手が変えたのが、自分の操作で変わっていない cell だけなら、自分の取り消しは断られない |
| stack | 相手が別の操作をした後に自分の操作を取り消しても、やり直しても、縦並びは 2 つ以上の item を持つ |
| kept | 相手が書き換えた文字は、自分の操作を取り消しても、やり直しても、書き換えた後の文字のまま残る |
| named | 相手が cell を書いた後や、page や列の名前を変えた後に自分の操作を取り消すと、相手だけが操作した時と同じ layout と table になる (解いていた縦並びのラベルは、解く前の文字で戻る) |

## 表の操作の規則

| axis | 規則 |
| --- | --- |
| cursor | 枠と範囲は、押した key と click のとおりの行と列に出る |
| shown | 表に出ている行は、同じ条件で選び、数、文字、空の順に並べた行と一致する |
| typed | 入力は、選んでいる cell と範囲だけを変える |
| copy | copy した内容は、選んだ範囲の全ての行と列と一致する |
| ink | 太字と塗りは、選んだ範囲の全ての cell に付き、入力し直しても残る |
| undo | 元に戻すと編集の前と、やり直すと編集の後と一致する |
| taken | 表の画面から出た操作は、行の数、絞り込み、選択がどの組でも断られない |
| hidden | 絞り込みで見えていない行は、どの操作でも変わらない |

## 値の書き込みの規則

| axis | 規則 |
| --- | --- |
| ways | 同じ値は、どの書き込み口から入れても同じ内容で保存される |
| still | 保存した値をもう一度書いても変わらない |
| typed | 空でない文字は、保存しても空にならない |
| alone | 他の人が変えていなければ、自分の値がそのまま入る |
| other | 文を混ぜる種類の列で、自分が変えていなければ、他の人の値がそのまま残る |

## 大きい databaseの規則

| axis | 規則 |
| --- | --- |
| open | 保存した database は、大きさに関わらず、開き直すと同じ中身になる |
| edit | 開き直した後の編集と保存も、次に開き直した時に残る |
| fault | 開く時も、続きを読む時も、保存する時も、storage の何回目の呼び出しが失敗しても、やり直せば最後に保存できた中身か、その後の中身になる |
| part | 大きい database は、一度に全部を読まず、続きは使う時に分けて読む |

## 文字の入力の規則

| axis | 規則 |
| --- | --- |
| same | 全員の画面と保存した文が、打ち終わると一致する |
| kept | 保存すると、足した文字は 1 回だけ入り、消した文字だけが消え、他の人の文字は変わらない |
| auto | 行頭の - や 1. の後の空白は list に、打った URL は link になる |
| held | 他の人の変更が届いても、保存前の自分の入力は残る |
| mine | 元に戻す操作は、自分が足した文字と消した文字だけを変える |
| caret | 他の人の変更が届いても、cursor の左の文字は変わらない |
| ink | 文字を選ばずに書式を押すと、次に打つ文字に付く |
| again | 元に戻した数だけやり直すと、戻す前の文と装飾に戻る |
| back | 保存した順の逆に元に戻すと、最初の文と装飾に戻る |

## 配置の操作の規則

| axis | 規則 |
| --- | --- |
| leaf | 項目は、移動しても増減せず、削除と複製では頼んだ分だけ変わる |
| order | 項目は、頼んだ位置に入る |
| tidy | 並び番号は 0 から続き、空の section と 1 つだけの縦並びは残らない |
| lane | section の項目は 12 列の 1 段に収まる |
| reply | 返した id の項目がある |
| half | 断った操作は何も変えない |
| taken | 画面で掴んで落とす操作と、端を引く操作は断られない |
| told | 落とした項目と幅を変えた項目は、予告の枠と同じ位置と幅になる |
| still | ほとんど動かさずに離した項目は、位置も幅も変わらない |
| idle | 幅を頼まない移動で見た目が変わらなければ、何も書かない |

## 2 人の配置の取り消しの規則

| axis | 規則 |
| --- | --- |
| alone | 1 人だけの操作は、取り消すと前に、やり直すと後に戻る |
| half | 断られた操作は何も変えない。取り消しは、相手が何をした後でも断られない |
| sound | 相手が何をした後に取り消しても、親の無い項目、空の section、1 つだけの縦並び、同じ項目の 2 つ目ができない |
| kept | 相手が消していない項目は、自分の取り消しで無くならない。自分が足した項目も、相手が動かしていたら残る。相手が消した項目は、自分の取り消しで戻らない |
| said | 相手が書いた文字は、自分の取り消しの後も残る |
| mine | 自分が足した項目は、相手が動かしも書き換えもしていなければ、取り消すと無くなる |
| again | 取り消してからやり直すと、相手の操作の後の形に戻る |
| back | 相手、自分の順に取り消すと 2 人の操作の前に、自分、相手の順にやり直すと後に戻る |

## file 一覧の操作の規則

| axis | 規則 |
| --- | --- |
| target | 操作は、選んでいる行だけに届く |
| shown | 選んでいる行は、画面に見えている行の中に収まる |
| calm | 選んでいない file は、名前も場所も中身も変わらない |
| shelf | 操作の後の一覧は、storage にある file と一致し、親の無い項目が無い |
| undo | 元に戻すと、前の一覧と中身に戻る |
| kept | storage の何回目の呼び出しが失敗しても、中身は無くならず、一覧は実体と一致する |
| empty | 失敗の後でごみ箱を空にしても、ごみ箱の外に見えている file は開ける |
| shut | ごみ箱にある file は公開物を持たず、公開もできない。公開物が消えるのは、ごみ箱へ入った file と消した file だけ |
| race | ごみ箱へ移す操作と公開が同時でも、storage のどの呼び出しの間に割り込んでも、ごみ箱にある file は公開物を持たない |

## 公開 form の回答の規則

| axis | 規則 |
| --- | --- |
| once | 届いた回答は、storage の何回目の呼び出しが失敗しても、取り込み直すと 1 回だけ入る |
| saved | 取り込んだ回答は、開き直しても 1 回だけ入っている |
| clean | 取り込んだ回答と、行き先の無い回答は、受け取り箱に残らない |
| own | 取り込みが失敗しても、元からある行は変わらない |
| shut | page がごみ箱にある form は閉じて公開もできず、それ以外の form は閉じない。form だけが先に閉じても、届いていた回答は今の列に入る |

## 公開した pageの規則

| axis | 規則 |
| --- | --- |
| shut | 公開した page は、改名しても開いたままで、消すかゴミ箱へ移すと閉じる。戻しても、もう一度公開するまで閉じたまま。触っていない page は閉じない |
| clean | 閉じた page の文字は、公開側のどこにも残らない。ゴミ箱にある page は、公開しても出ない |
| image | 画像は、開いている page で使っている物だけを返す |
| fault | storage の何回目の呼び出しが失敗しても、次に合わせ直した時に、閉じるべき page が閉じて、公開側に余りが残らない |
| race | 合わせ直している間に公開物が全て消えたら、公開物を作り直さない |

## chat の操作の規則

| axis | 規則 |
| --- | --- |
| halt | 止めると、返答の通信も止まる |
| aloud | 読み上げは、人が操作するか話しかけるまで、途中で消えない |
| wire | 返答を待っている表示は、通信中と一致する |
| ear | 読み上げている間は mic が入らず、閉じた window の mic と読み上げは止まっている |
| mic | mic の表示は、最後に頼んだ通りの装置の状態と一致する |
| shut | 閉じた window のまま、AI へ送信しない |
| typed | 入力中の文字は、送信した時、文字で command を選んだ時、自分で消した時だけ消える |
| asked | 送った質問は、会話を替えるまで画面から消えない |
| same | 画面の会話は、保存した同じ会話と一致し、別の会話が混ざらない |
| list | 一覧の取得に失敗しても、前の一覧は消えない |
