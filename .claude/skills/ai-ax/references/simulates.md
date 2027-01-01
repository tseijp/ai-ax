# DST の規則と状態空間 (安全性の定性化)

コードから生成した file。直接は編集しない。

`coverages.md` の命令と 1 行ずつ対応する。右の列はコードから取った根拠で、「判定なし」は機械でまだ確かめていない命令。

## 不正利用の防御

| 命令 | 規則 |
| --- | --- |
| 他人の file、room (Durable Object instance)、公開 link を、所有者の他は write できないようにしてください | 規則 10 個: endpoint room、endpoint hook、endpoint said、endpoint open、service の状態空間 fence、service の状態空間 link、service の状態空間 guest、database writer、file 一覧の操作 race、公開した page race |
| 所有者と、所有者が公開した範囲の外へ、data と secret を出さないでください | 規則 8 個: endpoint page、endpoint shut、service の状態空間 fence、公開した page clean、公開した page image、公開した page shut、file 一覧の操作 shut、公開 form の回答 shut |
| 境界条件を決めるコード (request handler、Durable Object の class、公開の read と write) は小さく保ってください | 判定なし |
| 確定した入力と保存した data は、誰の操作でも fault でも消えないようにしてください | 規則 28 個: database kept、database durable、database lost、service の状態空間 done、service の状態空間 durable、service の状態空間 back、service の状態空間 woken、service の状態空間 both、service の状態空間 two、文字の入力 held、文字の入力 kept、値の書き込み typed、値の書き込み alone、値の書き込み other、列と field の undo far、列と field の undo kept、列と field の undo again、2 人の layout の undo kept、2 人の layout の undo said、2 人の layout の undo mine、file 一覧の操作 calm、file 一覧の操作 kept、file 一覧の操作 empty、公開 form の回答 once、公開 form の回答 own、公開 form の回答 clean、大きい database open、大きい database edit |
| 保存した data は、reopen の後も、replica の間の同期の後も、同じ中身に収束するようにしてください | 規則 32 個: database intact、database half、database both、database undo、database round、database view、database batch、service の状態空間 half、service の状態空間 near、service の状態空間 copy、service の状態空間 pair、service の状態空間 refs、service の状態空間 undo、service の状態空間 redo、service の状態空間 intact、列と field の undo undo、列と field の undo half、列と field の undo gone、列と field の undo named、表の操作 undo、表の操作 shown、layout の操作 half、layout の操作 tidy、layout の操作 leaf、2 人の layout の undo half、2 人の layout の undo sound、2 人の layout の undo back、file 一覧の操作 shelf、file 一覧の操作 undo、公開 form の回答 saved、公開した page fault、大きい database fault |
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
| open | open した database は、必ず read できる |
| half | reject された入力は、何も変更しない |
| said | reject の理由に、sqlite の内部の message を含めない |
| kept | accept した入力の値は、table に有る |
| dated | 追加した行の作成日時と更新日時、値が変わった行の更新日時は入力の時刻になり、既存の行の作成日時は変わらない |
| lined | 列の追加、削除、rename の後、追加した列は指定した列の前に入り、他の列の並び順は変わらない |
| batch | まとめて送った変更は、1 つずつ送った結果と一致する |
| undo | undo すると編集の前と、redo すると編集の後と一致する |
| round | 続けて undo してから同じ回数だけ redo すると、元と一致する。undo した後に新しく編集したら、redo は何もしない |
| two | 自分の編集を undo しても、他の client の編集は残る |
| both | 同じ cell を 2 人が concurrent に変更すると両方が残り、undo と redo は自分の変更だけを対象にする |
| view | 開いている view は、同じ条件の SQL の結果と一致する |
| ink | view に表示されている書式は、保存されている書式と一致する |
| lost | read に失敗した入力は、何も変更しない |
| save | 保存の response は、store の成否と一致する |
| count | 保存は store に 1 回だけ write し、変更が無ければ write しない |
| durable | reopen した内容は、最後に保存できた内容と一致する |
| writer | 後から open した方だけが write でき、先の方は reject される |
| intact | database の整合性の検査 (integrity check) は、ok を返す |

## 状態空間

| use | event |
| --- | --- |
| calm、crowd、long、bulk | none、crash、fault、rival、restart |

## service の状態空間の規則

| axis | 規則 |
| --- | --- |
| done | accept した入力の値は table か layout に有り、rename した後と削除した後の参照は追従する |
| half | reject された入力は、table と layout を変更しない |
| known | 存在する item を指定した入力は、見つからないという理由で reject されない。公開に関わらない入力は、file を開いていないことを理由に reject されない |
| state | 画面の state は、どの key も service が宣言した初期値と同じ型を保つ |
| near | 接続中の全ての client の tree が、server の tree と一致する |
| pair | layout の page と table は一対一になる |
| home | ホームページは、file に 1 つまで |
| copy | tree が持つ行と列の copy は、table と一致する |
| refs | 参照は全て、存在する page、行、列、item を指す |
| stack | 縦並びは、2 つ以上の item を持つ |
| seat | field を置いた page に追加した列は、layout にも field が作られる |
| fence | 自分の file と自分の公開先の外は、read も write も delete もしない。他人の公開 id を知っていても、自分の file には設定できない |
| link | 公開中の表示と、外部から開ける published object は一致する。削除した file や page と、ゴミ箱へ移した file や page の公開は残らない |
| undo | 自分の編集を undo すると、編集の前と一致する |
| redo | undo した編集を redo すると、編集の後と一致する。undo した後に新しく編集したら、redo は何もしない |
| vain | 何も変更しなかった入力は、undo の履歴を 1 段も消費しない |
| shelf | file の一覧は store の内容と一致し、pin は存在する file を指す |
| both | 同じ文を 2 人が concurrent に編集すると、両方の入力が残る (数値・日付・選択の列は後から書いた値になる) |
| two | 自分の編集を undo しても他の client の編集は残り、他の client が編集した後でも自分の undo は redo できる。他の client が page や列を rename した後でも、2 人とも undo すると 2 人の編集の前と一致する |
| open | 開いている行は、他の行の追加と削除や page の rename を undo した後も、同じ行のまま |
| woken | server の hibernation 中も開いていた画面の操作は、server を復帰させた操作も含めて残る |
| back | 切断していた画面が reconnect しても、その間に変わった table と layout と file は元に戻らない |
| durable | reopen した内容は、最後に保存した内容か、その後に画面に表示された内容のどれかと一致する |
| once | 変更の無い保存は、store に write しない |
| still | 接続したまま操作が無い間は、通信も store の read と write も 0 回で、server に timer の予約が残らない |
| frame | page を指定した入力は、その page 以外の table と layout を変更しない |
| blind | 値か layout を変更した入力には、その入力専用の判定がある |
| stamp | 更新日時は、値が変わった行だけが現在時刻になる |
| guest | form から受信した回答は、公開した後に列や page を rename しても、import すると 1 行だけになり、現在の列に入る。form に無い列への回答は reject する |
| intact | database の整合性の検査 (integrity check) は、ok を返す |

## endpointの規則

| axis | 規則 |
| --- | --- |
| room | 到達する room は、login した本人の file の room だけ |
| hook | login が必要な endpoint は、本人の id でだけ実行される |
| page | login が無ければ、公開 page と配布する file 以外は開かない |
| said | room へ渡す request は、room の名前と内部用の key に client の申告値を使わない |
| shut | 内部用の key と secret は、response に含まれない |
| open | 本人の file は、本人なら必ず開く |

## reconnectの規則

| axis | 規則 |
| --- | --- |
| calm | 接続できない server への reconnect の間隔は backoff し、visible な画面は 1 時間に 61 回まで、hidden な画面は 1 時間に 2 回まで |
| quick | 接続していた画面は、1 度切断しても 1 秒以内に reconnect する |
| back | server が復旧すると、画面が visible に戻るか network が online に戻った時は 1 秒以内に、何も起きなくても visible な画面は 61 秒以内に、hidden な画面は 1 時間以内に reconnect する |
| shut | open を拒否された file へは、その後 1 度も reconnect しない |

## 列と field の undoの規則

| axis | 規則 |
| --- | --- |
| undo | 列、行、page、field のどの操作も、undo すると layout と table が操作の前と、redo すると後と一致する |
| seat | field のある page に追加した列は、どの操作で追加しても field が作られ、既存の列の layout は変わらない |
| gone | 削除した列と古い名前を参照する item は、どの操作の後にも残らない |
| half | reject された操作は、layout も table も変更しない |
| far | 他の client が別の操作をした後に自分の操作を undo しても、自分の操作で作った field を除き、他の client が残した field と、他の client が置いた文字の item が全て残り、他の client が作った section の内容は変わらない |
| again | 他の client が別の操作をした後に自分の操作を undo して redo すると、他の client の操作の後の layout と table に戻る |
| free | 他の client が変更したのが、自分の操作で変わっていない cell だけなら、自分の undo は reject されない |
| stack | 他の client が別の操作をした後に自分の操作を undo しても redo しても、縦並びは 2 つ以上の item を持つ |
| kept | 他の client が書き換えた文字は、自分の操作を undo しても redo しても、書き換えた後の文字のまま残る |
| named | 他の client が cell を書いた後や、page や列を rename した後に自分の操作を undo すると、他の client だけが操作した時と同じ layout と table になる (解除していた縦並びのラベルは、解除する前の文字で戻る) |

## 表の操作の規則

| axis | 規則 |
| --- | --- |
| cursor | 選択の枠と範囲は、入力した key と click のとおりの行と列に表示される |
| shown | 表に表示される行は、同じ条件で filter し、数値、文字列、空の順に sort した行と一致する |
| typed | 入力は、選択中の cell と範囲だけを変更する |
| copy | copy した内容は、選択した範囲の全ての行と列と一致する |
| ink | 太字と塗りつぶしは、選択した範囲の全ての cell に適用され、再入力しても残る |
| undo | undo すると編集の前と、redo すると編集の後と一致する |
| taken | 表の画面から送信した操作は、行数、filter、選択のどの組合せでも reject されない |
| hidden | filter で非表示の行は、どの操作でも変わらない |
| aside | 出さないと指定した列は、どの操作の後も表に出ない |

## 値の書き込みの規則

| axis | 規則 |
| --- | --- |
| ways | 同じ値は、どの write 経路で入力しても同じ内容で保存される |
| still | 保存した値を再度 write しても変わらない |
| typed | 空でない文字列は、保存しても空にならない |
| alone | 他の client が変更していなければ、自分の値がそのまま保存される |
| other | 文を merge する種類の列で、自分が変更していなければ、他の client の値がそのまま残る |

## 大きい databaseの規則

| axis | 規則 |
| --- | --- |
| open | 保存した database は、size に関わらず、reopen すると同じ内容になる |
| edit | reopen した後の編集と保存も、次に reopen した時に残る |
| fault | open、続きの read、保存のどの段階で storage の何回目の呼び出しが失敗しても、retry すれば最後に保存できた内容か、その後の内容になる |
| part | 大きい database は、一度に全体を read せず、続きは必要になった時に分割して read する |

## 文字の入力の規則

| axis | 規則 |
| --- | --- |
| same | 全員の画面と保存した文は、入力が終わると一致する |
| kept | 保存すると、追加した文字は 1 回だけ入り、削除した文字だけが消え、他の client の文字は変わらない |
| auto | 行頭の - や 1. の後の空白は list に、入力した URL は link になる |
| held | 他の client の変更を受信しても、保存前の自分の入力は残る |
| mine | undo は、自分が追加した文字と削除した文字だけを変更する |
| caret | 他の client の変更を受信しても、cursor の左の文字は変わらない |
| ink | 文字を選択せずに書式を指定すると、次に入力する文字に適用される |
| again | undo と同じ回数だけ redo すると、undo する前の文と装飾に戻る |
| back | 保存した順の逆に undo すると、最初の文と装飾に戻る |

## layout の操作の規則

| axis | 規則 |
| --- | --- |
| leaf | item は、移動しても増減せず、削除と複製では指定した分だけ増減する |
| order | item は、指定した位置に入る |
| tidy | 並び順の番号は 0 からの連番で、空の section と 1 つだけの縦並びは残らない |
| lane | section の item は 12 列の 1 段に収まる |
| reply | response の id の item が存在する |
| half | reject された操作は何も変更しない |
| taken | 画面の drag and drop と、端の resize は reject されない |
| told | drop した item と resize した item は、drop guide と同じ位置と幅になる |
| still | ほとんど動かさずに drop した item は、位置も幅も変わらない |
| idle | 幅を指定しない移動で見た目が変わらなければ、何も write しない |

## 2 人の layout の undoの規則

| axis | 規則 |
| --- | --- |
| alone | 1 人だけの操作は、undo すると操作の前に、redo すると操作の後に戻る |
| half | reject された操作は何も変更しない。undo は、他の client が何をした後でも reject されない |
| sound | 他の client が何をした後に undo しても、親の無い item (orphan)、空の section、1 つだけの縦並び、同じ item の重複ができない |
| kept | 他の client が削除していない item は、自分の undo で失われない。自分が追加した item も、他の client が移動していたら残る。他の client が削除した item は、自分の undo で復活しない |
| said | 他の client が書いた文字は、自分の undo の後も残る |
| mine | 自分が追加した item は、他の client が移動も書き換えもしていなければ、undo すると消える |
| again | undo してから redo すると、他の client の操作の後の layout に戻る |
| back | 他の client、自分の順に undo すると 2 人の操作の前に、自分、他の client の順に redo すると後に戻る |

## file 一覧の操作の規則

| axis | 規則 |
| --- | --- |
| target | 操作は、選択中の行だけに適用される |
| shown | 選択中の行は、画面に表示されている行に含まれる |
| calm | 選択していない file は、名前も親 folder も内容も変わらない |
| shelf | 操作の後の一覧は、storage にある file と一致し、親の無い item (orphan) が無い |
| undo | undo すると、前の一覧と内容に戻る |
| kept | storage の何回目の呼び出しが失敗しても、内容は失われず、一覧は storage の object と一致する |
| empty | 失敗の後でごみ箱を空にしても、ごみ箱の外に表示されている file は開ける |
| shut | ごみ箱にある file は published object を持たず、公開もできない。published object が削除されるのは、ごみ箱へ移した file と削除した file だけ |
| race | ごみ箱への移動と公開が concurrent に実行され、storage のどの呼び出しの間に interleave しても、ごみ箱にある file は published object を持たない |

## 公開 form の回答の規則

| axis | 規則 |
| --- | --- |
| once | 受信した回答は、storage の何回目の呼び出しが失敗しても、再度 import すると 1 回だけ入る |
| saved | import した回答は、reopen しても 1 回だけ入っている |
| clean | import した回答と、import 先の無い回答は、inbox に残らない |
| own | import が失敗しても、既存の行は変わらない |
| shut | page がごみ箱にある form は閉じて公開もできず、それ以外の form は閉じない。form だけが先に閉じても、受信済みの回答は現在の列に入る |

## 公開した pageの規則

| axis | 規則 |
| --- | --- |
| shut | 公開した page は、rename しても公開されたままで、削除するかゴミ箱へ移すと非公開になる。ゴミ箱から戻しても、再度公開するまで非公開のまま。操作していない page は非公開にならない |
| clean | 非公開になった page の文字は、公開側のどこにも残らない。ゴミ箱にある page は、公開しても表示されない |
| image | 画像は、公開中の page で使っているものだけを返す |
| fault | storage の何回目の呼び出しが失敗しても、次の同期で、非公開にすべき page が非公開になり、公開側に orphan が残らない |
| race | 同期の途中で published object が全て削除されたら、published object を再生成しない |

## chat の操作の規則

| axis | 規則 |
| --- | --- |
| halt | 停止すると、response の stream も abort される |
| aloud | 読み上げは、人が操作するか話しかけるまで、途中で停止しない |
| wire | response を待っている表示は、通信中の状態と一致する |
| ear | 読み上げ中は mic が off になり、閉じた window の mic と読み上げは停止している |
| mic | mic の表示は、最後に要求した device の状態と一致する |
| shut | 閉じた window から、AI へ送信しない |
| typed | 入力中の文字は、送信した時、文字で command を選択した時、自分で削除した時だけ消える |
| asked | 送信した質問は、会話を切り替えるまで画面から消えない |
| same | 画面の会話は、保存した同じ会話と一致し、別の会話が混在しない |
| list | 一覧の取得に失敗しても、前の一覧は消えない |
