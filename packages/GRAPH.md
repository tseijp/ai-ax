# ai-ax package graph

import 文から機械生成。実線 = 親から子 package への import。share (`*-share`、`share`) への import は本数が多いため図から除外し、下の表に本数を記載。

```mermaid
flowchart LR
    n0["client"]
    n1["client-db"]
    n2["client-db-compiler"]
    n3["client-db-compiler-parse"]
    n4(["client-db-compiler-parse-procedural-csv"])
    n5["client-db-compiler-plan"]
    n6(["client-db-compiler-plan-procedural-cursor"])
    n7(["client-db-compiler-plan-procedural-name"])
    n9["client-db-executer"]
    n10["client-db-executer-dom"]
    n12["client-db-executer-state"]
    n13["client-db-executer-state-wire"]
    n15["client-ui"]
    n16["client-ui-chat"]
    n17["client-ui-chat-compiler"]
    n18["client-ui-chat-compiler-parse"]
    n19["client-ui-chat-compiler-plan"]
    n20(["client-ui-chat-compiler-plan-procedural-talk"])
    n21["client-ui-chat-executer"]
    n22["client-ui-chat-executer-dom"]
    n23["client-ui-chat-executer-dom-wire"]
    n26["client-ui-drive"]
    n27["client-ui-drive-compiler"]
    n28["client-ui-drive-compiler-parse"]
    n29(["client-ui-drive-compiler-parse-procedural-keys"])
    n30["client-ui-drive-compiler-plan"]
    n31(["client-ui-drive-compiler-plan-procedural-list"])
    n32["client-ui-drive-executer"]
    n33["client-ui-drive-executer-dom"]
    n34(["client-ui-drive-executer-dom-procedural-rows"])
    n37["client-ui-excel"]
    n38["client-ui-excel-compiler"]
    n39["client-ui-excel-compiler-parse"]
    n40["client-ui-excel-compiler-plan"]
    n41(["client-ui-excel-compiler-plan-procedural-query"])
    n42["client-ui-excel-executer"]
    n43["client-ui-excel-executer-dom"]
    n45["client-ui-form"]
    n46["client-ui-form-compiler"]
    n47["client-ui-form-compiler-parse"]
    n48["client-ui-form-compiler-plan"]
    n49(["client-ui-form-compiler-plan-procedural-row"])
    n50["client-ui-form-executer"]
    n51["client-ui-form-executer-dom"]
    n53["client-ui-plan"]
    n54["client-ui-plan-compiler"]
    n55["client-ui-plan-compiler-parse"]
    n56["client-ui-plan-compiler-plan"]
    n57(["client-ui-plan-compiler-plan-procedural-date"])
    n58["client-ui-plan-executer"]
    n59["client-ui-plan-executer-dom"]
    n62["client-ui-slide"]
    n63["client-ui-slide-compiler"]
    n64["client-ui-slide-compiler-parse"]
    n65["client-ui-slide-compiler-plan"]
    n66(["client-ui-slide-compiler-plan-procedural-grid"])
    n67["client-ui-slide-executer"]
    n68["client-ui-slide-executer-dom"]
    n70["core"]
    n71["core-compiler"]
    n72["core-compiler-parse"]
    n73(["core-compiler-parse-procedural-check"])
    n74["core-compiler-plan"]
    n75(["core-compiler-plan-procedural-side"])
    n77["core-executer"]
    n79["core-executer-tree"]
    n80["core-executer-tree-wire"]
    n82["hono"]
    n83["hono-compiler"]
    n84["hono-compiler-parse"]
    n85(["hono-compiler-parse-procedural-path"])
    n86["hono-compiler-plan"]
    n87(["hono-compiler-plan-procedural-guard"])
    n89["hono-executer"]
    n90["hono-executer-auth"]
    n91["hono-executer-relay"]
    n94["server"]
    n95["server-ai"]
    n96["server-ai-compiler"]
    n97["server-ai-compiler-parse"]
    n98(["server-ai-compiler-parse-procedural-check"])
    n99["server-ai-compiler-plan"]
    n100(["server-ai-compiler-plan-procedural-body"])
    n102["server-ai-executer"]
    n103["server-ai-executer-claude"]
    n104(["server-ai-executer-claude-procedural-sse"])
    n105["server-ai-executer-sandbox"]
    n106(["server-ai-executer-sandbox-procedural-wrap"])
    n109["server-db"]
    n110["server-db-compiler"]
    n111["server-db-compiler-parse"]
    n112(["server-db-compiler-parse-procedural-check"])
    n113["server-db-compiler-plan"]
    n115["server-db-compiler-plan-sync"]
    n116["server-db-compiler-plan-write"]
    n117["server-db-compiler-plan-write-table"]
    n119["server-db-executer"]
    n121["server-db-executer-sqlite"]
    n122["server-db-executer-sqlite-page"]
    n123(["server-db-executer-sqlite-page-procedural-frame"])
    n124["server-db-executer-sqlite-page-store"]
    n125(["server-db-executer-sqlite-page-store-procedural-codec"])
    n126(["server-db-executer-sqlite-procedural-guard"])
    n127["server-db-executer-tree"]
    n1 --> n2
    n1 --> n9
    n2 --> n3
    n2 --> n5
    n3 --> n4
    n5 --> n6
    n5 --> n7
    n9 --> n10
    n9 --> n12
    n12 --> n13
    n15 --> n16
    n15 --> n26
    n15 --> n37
    n15 --> n45
    n15 --> n53
    n15 --> n62
    n16 --> n17
    n16 --> n21
    n17 --> n18
    n17 --> n19
    n19 --> n20
    n21 --> n22
    n22 --> n23
    n26 --> n27
    n26 --> n32
    n27 --> n28
    n27 --> n30
    n28 --> n29
    n30 --> n31
    n32 --> n33
    n33 --> n34
    n37 --> n38
    n37 --> n42
    n38 --> n39
    n38 --> n40
    n40 --> n41
    n42 --> n43
    n45 --> n46
    n45 --> n50
    n46 --> n47
    n46 --> n48
    n48 --> n49
    n50 --> n51
    n53 --> n54
    n53 --> n58
    n54 --> n55
    n54 --> n56
    n56 --> n57
    n58 --> n59
    n62 --> n63
    n62 --> n67
    n63 --> n64
    n63 --> n65
    n65 --> n66
    n67 --> n68
    n70 --> n71
    n70 --> n77
    n71 --> n72
    n71 --> n74
    n72 --> n73
    n74 --> n75
    n77 --> n79
    n79 --> n80
    n82 --> n83
    n82 --> n89
    n83 --> n84
    n83 --> n86
    n84 --> n85
    n86 --> n87
    n89 --> n90
    n89 --> n91
    n95 --> n96
    n95 --> n102
    n96 --> n97
    n96 --> n99
    n97 --> n98
    n99 --> n100
    n102 --> n103
    n102 --> n105
    n103 --> n104
    n105 --> n106
    n109 --> n110
    n109 --> n119
    n110 --> n111
    n110 --> n113
    n111 --> n112
    n113 --> n115
    n113 --> n116
    n116 --> n117
    n119 --> n121
    n119 --> n127
    n121 --> n122
    n121 --> n126
    n122 --> n123
    n122 --> n124
    n124 --> n125
```

| share package | import される本数 |
| --- | --- |
| `client-db-compiler-share` | 1 |
| `client-db-executer-share` | 1 |
| `client-db-share` | 10 |
| `client-ui-chat-executer-share` | 1 |
| `client-ui-chat-share` | 7 |
| `client-ui-drive-executer-share` | 1 |
| `client-ui-drive-share` | 6 |
| `client-ui-excel-share` | 5 |
| `client-ui-form-share` | 5 |
| `client-ui-plan-share` | 5 |
| `client-ui-share` | 26 |
| `client-ui-slide-share` | 5 |
| `core-compiler-share` | 1 |
| `core-executer-share` | 1 |
| `core-share` | 7 |
| `hono-compiler-share` | 2 |
| `hono-executer-share` | 1 |
| `hono-share` | 9 |
| `server-ai-compiler-share` | 1 |
| `server-ai-executer-share` | 1 |
| `server-ai-share` | 9 |
| `server-db-compiler-plan-share` | 3 |
| `server-db-compiler-share` | 2 |
| `server-db-executer-share` | 1 |
| `server-db-share` | 16 |
| `share` | 54 |
