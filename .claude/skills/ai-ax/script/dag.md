# ai-ax package DAG

packages 176 / edges 348 / cycles 0

四角 = declarative、角丸 = procedural、六角 = share。太い実線 = 親から子、薄い青の点線 = 祖先の share、ごく薄い灰の点線 = `@ai-ax/share`、赤の太線 = 規則の外。share への edge は先に描くので他の線の下に入る。node の数字は src の行数。

```mermaid
flowchart LR
    classDef declarative fill:#202124,stroke:#f1f3f4,color:#f1f3f4
    classDef procedural fill:#3c4043,stroke:#bdc1c6,color:#f1f3f4
    classDef share fill:#202124,stroke:#5f6368,color:#9aa0a6
    subgraph client
        n0["client<br/>34L"]:::declarative
        n1["client-db<br/>33L"]:::declarative
        n2["compiler<br/>9L"]:::declarative
        n3["parse<br/>37L"]:::declarative
        n4(["csv<br/>23L"]):::procedural
        n5["plan<br/>107L"]:::declarative
        n6(["cursor<br/>34L"]):::procedural
        n7(["name<br/>22L"]):::procedural
        n8{{"share<br/>11L"}}:::share
        n9["executer<br/>31L"]:::declarative
        n10["dom<br/>138L"]:::declarative
        n11["state<br/>54L"]:::declarative
        n12["wire<br/>16L"]:::declarative
        n13{{"share<br/>9L"}}:::share
        n14{{"share<br/>61L"}}:::share
        n15["client-ui<br/>8L"]:::declarative
        n16["chat<br/>29L"]:::declarative
        n17["compiler<br/>9L"]:::declarative
        n18["parse<br/>13L"]:::declarative
        n19["plan<br/>23L"]:::declarative
        n20(["talk<br/>6L"]):::procedural
        n21["executer<br/>17L"]:::declarative
        n22["dom<br/>33L"]:::declarative
        n23["wire<br/>26L"]:::declarative
        n24{{"share<br/>2L"}}:::share
        n25{{"share<br/>13L"}}:::share
        n26["drive<br/>21L"]:::declarative
        n27["compiler<br/>9L"]:::declarative
        n28["parse<br/>15L"]:::declarative
        n29(["keys<br/>8L"]):::procedural
        n30["plan<br/>36L"]:::declarative
        n31(["list<br/>2L"]):::procedural
        n32["executer<br/>15L"]:::declarative
        n33["dom<br/>83L"]:::declarative
        n34(["rows<br/>24L"]):::procedural
        n35{{"share<br/>2L"}}:::share
        n36{{"share<br/>22L"}}:::share
        n37["excel<br/>19L"]:::declarative
        n38["compiler<br/>9L"]:::declarative
        n39["parse<br/>9L"]:::declarative
        n40["plan<br/>22L"]:::declarative
        n41(["query<br/>13L"]):::procedural
        n42["executer<br/>6L"]:::declarative
        n43["dom<br/>30L"]:::declarative
        n44{{"share<br/>7L"}}:::share
        n45["form<br/>19L"]:::declarative
        n46["compiler<br/>9L"]:::declarative
        n47["parse<br/>9L"]:::declarative
        n48["plan<br/>22L"]:::declarative
        n49(["row<br/>4L"]):::procedural
        n50["executer<br/>16L"]:::declarative
        n51["dom<br/>24L"]:::declarative
        n52{{"share<br/>7L"}}:::share
        n53["plan<br/>19L"]:::declarative
        n54["compiler<br/>9L"]:::declarative
        n55["parse<br/>12L"]:::declarative
        n56["plan<br/>25L"]:::declarative
        n57(["date<br/>19L"]):::procedural
        n58["executer<br/>6L"]:::declarative
        n59["dom<br/>37L"]:::declarative
        n60{{"share<br/>7L"}}:::share
        n61["slide<br/>19L"]:::declarative
        n62["compiler<br/>9L"]:::declarative
        n63["parse<br/>11L"]:::declarative
        n64["plan<br/>24L"]:::declarative
        n65(["grid<br/>23L"]):::procedural
        n66["executer<br/>6L"]:::declarative
        n67["dom<br/>35L"]:::declarative
        n68{{"share<br/>7L"}}:::share
        n69{{"share<br/>121L"}}:::share
    end
    subgraph core
        n70["core<br/>137L"]:::declarative
        n71["compiler<br/>9L"]:::declarative
        n72["parse<br/>23L"]:::declarative
        n73(["check<br/>8L"]):::procedural
        n74["plan<br/>18L"]:::declarative
        n75(["side<br/>6L"]):::procedural
        n76{{"share<br/>2L"}}:::share
        n77["executer<br/>57L"]:::declarative
        n78["tree<br/>32L"]:::declarative
        n79["wire<br/>51L"]:::declarative
        n80{{"share<br/>22L"}}:::share
        n81{{"share<br/>32L"}}:::share
    end
    subgraph hono
        n82["hono<br/>27L"]:::declarative
        n83["compiler<br/>7L"]:::declarative
        n84["parse<br/>19L"]:::declarative
        n85(["path<br/>6L"]):::procedural
        n86["plan<br/>16L"]:::declarative
        n87(["guard<br/>6L"]):::procedural
        n88{{"share<br/>7L"}}:::share
        n89["executer<br/>38L"]:::declarative
        n90["auth<br/>51L"]:::declarative
        n91["relay<br/>41L"]:::declarative
        n92{{"share<br/>4L"}}:::share
        n93{{"share<br/>46L"}}:::share
    end
    subgraph server
        n94["server<br/>55L"]:::declarative
        n95["server-ai<br/>29L"]:::declarative
        n96["compiler<br/>10L"]:::declarative
        n97["parse<br/>33L"]:::declarative
        n98(["check<br/>12L"]):::procedural
        n99["plan<br/>13L"]:::declarative
        n100(["body<br/>15L"]):::procedural
        n101{{"share<br/>2L"}}:::share
        n102["executer<br/>33L"]:::declarative
        n103["claude<br/>32L"]:::declarative
        n104(["sse<br/>38L"]):::procedural
        n105["sandbox<br/>16L"]:::declarative
        n106(["wrap<br/>22L"]):::procedural
        n107{{"share<br/>9L"}}:::share
        n108{{"share<br/>33L"}}:::share
        n109["server-db<br/>35L"]:::declarative
        n110["compiler<br/>9L"]:::declarative
        n111["parse<br/>42L"]:::declarative
        n112(["check<br/>28L"]):::procedural
        n113["plan<br/>9L"]:::declarative
        n114["sync<br/>64L"]:::declarative
        n115["write<br/>72L"]:::declarative
        n116["table<br/>54L"]:::declarative
        n117{{"share<br/>44L"}}:::share
        n118{{"share<br/>16L"}}:::share
        n119["executer<br/>80L"]:::declarative
        n120["sqlite<br/>52L"]:::declarative
        n121["page<br/>106L"]:::declarative
        n122["store<br/>105L"]:::declarative
        n123(["codec<br/>78L"]):::procedural
        n124(["frame<br/>15L"]):::procedural
        n125(["guard<br/>18L"]):::procedural
        n126["tree<br/>59L"]:::declarative
        n127{{"share<br/>6L"}}:::share
        n128{{"share<br/>119L"}}:::share
    end
    subgraph test
        n129["test<br/>6L"]:::declarative
        n130["test-ai<br/>5L"]:::declarative
        n131["compiler<br/>6L"]:::declarative
        n132["parse<br/>5L"]:::declarative
        n133["tmp<br/>2L"]:::declarative
        n134(["tmp<br/>2L"]):::procedural
        n135["plan<br/>5L"]:::declarative
        n136["tmp<br/>2L"]:::declarative
        n137(["tmp<br/>2L"]):::procedural
        n138{{"share<br/>2L"}}:::share
        n139["executer<br/>5L"]:::declarative
        n140["tmp<br/>5L"]:::declarative
        n141["tmp<br/>2L"]:::declarative
        n142(["tmp<br/>2L"]):::procedural
        n143{{"share<br/>2L"}}:::share
        n144{{"share<br/>2L"}}:::share
        n145["test-db<br/>5L"]:::declarative
        n146["compiler<br/>6L"]:::declarative
        n147["parse<br/>5L"]:::declarative
        n148["tmp<br/>2L"]:::declarative
        n149(["tmp<br/>2L"]):::procedural
        n150["plan<br/>5L"]:::declarative
        n151["tmp<br/>2L"]:::declarative
        n152(["tmp<br/>2L"]):::procedural
        n153{{"share<br/>2L"}}:::share
        n154["executer<br/>5L"]:::declarative
        n155["tmp<br/>5L"]:::declarative
        n156["tmp<br/>2L"]:::declarative
        n157(["tmp<br/>2L"]):::procedural
        n158{{"share<br/>2L"}}:::share
        n159{{"share<br/>2L"}}:::share
        n160["test-ui<br/>5L"]:::declarative
        n161["compiler<br/>6L"]:::declarative
        n162["parse<br/>5L"]:::declarative
        n163["tmp<br/>2L"]:::declarative
        n164(["tmp<br/>2L"]):::procedural
        n165["plan<br/>5L"]:::declarative
        n166["tmp<br/>2L"]:::declarative
        n167(["tmp<br/>2L"]):::procedural
        n168{{"share<br/>2L"}}:::share
        n169["executer<br/>5L"]:::declarative
        n170["tmp<br/>5L"]:::declarative
        n171["tmp<br/>2L"]:::declarative
        n172(["tmp<br/>2L"]):::procedural
        n173{{"share<br/>2L"}}:::share
        n174{{"share<br/>2L"}}:::share
    end
    subgraph share
        n175{{"share<br/>267L"}}:::share
    end
    n0 -.-> n175
    n1 -.-> n175
    n2 -.-> n175
    n5 -.-> n175
    n8 -.-> n175
    n9 -.-> n175
    n10 -.-> n175
    n16 -.-> n175
    n17 -.-> n175
    n19 -.-> n175
    n23 -.-> n175
    n26 -.-> n175
    n27 -.-> n175
    n30 -.-> n175
    n33 -.-> n175
    n37 -.-> n175
    n38 -.-> n175
    n40 -.-> n175
    n45 -.-> n175
    n46 -.-> n175
    n48 -.-> n175
    n53 -.-> n175
    n54 -.-> n175
    n56 -.-> n175
    n61 -.-> n175
    n62 -.-> n175
    n64 -.-> n175
    n69 -.-> n175
    n70 -.-> n175
    n71 -.-> n175
    n72 -.-> n175
    n74 -.-> n175
    n77 -.-> n175
    n80 -.-> n175
    n81 -.-> n175
    n82 -.-> n175
    n83 -.-> n175
    n86 -.-> n175
    n87 -.-> n175
    n89 -.-> n175
    n91 -.-> n175
    n95 -.-> n175
    n96 -.-> n175
    n99 -.-> n175
    n102 -.-> n175
    n109 -.-> n175
    n110 -.-> n175
    n113 -.-> n175
    n114 -.-> n175
    n115 -.-> n175
    n116 -.-> n175
    n117 -.-> n175
    n119 -.-> n175
    n122 -.-> n175
    n129 -.-> n175
    n1 -.-> n14
    n2 -.-> n14
    n3 -.-> n14
    n5 -.-> n14
    n5 -.-> n8
    n6 -.-> n14
    n8 -.-> n14
    n9 -.-> n14
    n10 -.-> n14
    n10 -.-> n13
    n11 -.-> n14
    n12 -.-> n14
    n15 -.-> n69
    n16 -.-> n69
    n16 -.-> n25
    n17 -.-> n25
    n18 -.-> n25
    n19 -.-> n69
    n19 -.-> n25
    n20 -.-> n25
    n21 -.-> n69
    n21 -.-> n24
    n22 -.-> n69
    n22 -.-> n25
    n23 -.-> n69
    n23 -.-> n25
    n26 -.-> n69
    n26 -.-> n36
    n27 -.-> n36
    n28 -.-> n36
    n30 -.-> n69
    n30 -.-> n36
    n32 -.-> n69
    n32 -.-> n35
    n33 -.-> n69
    n33 -.-> n36
    n34 -.-> n36
    n37 -.-> n69
    n37 -.-> n44
    n38 -.-> n44
    n39 -.-> n44
    n40 -.-> n69
    n40 -.-> n44
    n42 -.-> n69
    n43 -.-> n69
    n43 -.-> n44
    n45 -.-> n69
    n45 -.-> n52
    n46 -.-> n52
    n47 -.-> n52
    n48 -.-> n69
    n48 -.-> n52
    n50 -.-> n69
    n51 -.-> n69
    n51 -.-> n52
    n53 -.-> n69
    n53 -.-> n60
    n54 -.-> n60
    n55 -.-> n60
    n56 -.-> n69
    n56 -.-> n60
    n58 -.-> n69
    n59 -.-> n69
    n59 -.-> n60
    n61 -.-> n69
    n61 -.-> n68
    n62 -.-> n68
    n63 -.-> n68
    n64 -.-> n69
    n64 -.-> n68
    n66 -.-> n69
    n67 -.-> n69
    n67 -.-> n68
    n70 -.-> n81
    n71 -.-> n76
    n72 -.-> n81
    n74 -.-> n81
    n75 -.-> n81
    n77 -.-> n81
    n77 -.-> n80
    n78 -.-> n81
    n79 -.-> n81
    n82 -.-> n93
    n83 -.-> n93
    n84 -.-> n93
    n84 -.-> n88
    n85 -.-> n93
    n86 -.-> n93
    n86 -.-> n88
    n87 -.-> n93
    n89 -.-> n93
    n89 -.-> n92
    n90 -.-> n93
    n91 -.-> n93
    n95 -.-> n108
    n96 -.-> n101
    n96 -.-> n108
    n97 -.-> n108
    n99 -.-> n108
    n100 -.-> n108
    n102 -.-> n108
    n102 -.-> n107
    n103 -.-> n108
    n105 -.-> n108
    n106 -.-> n108
    n109 -.-> n128
    n110 -.-> n128
    n111 -.-> n118
    n111 -.-> n128
    n113 -.-> n128
    n114 -.-> n128
    n114 -.-> n117
    n115 -.-> n128
    n115 -.-> n118
    n115 -.-> n117
    n116 -.-> n128
    n116 -.-> n117
    n117 -.-> n128
    n118 -.-> n128
    n119 -.-> n128
    n119 -.-> n127
    n120 -.-> n128
    n121 -.-> n128
    n122 -.-> n128
    n123 -.-> n128
    n124 -.-> n128
    n126 -.-> n128
    n130 -.-> n144
    n131 -.-> n144
    n131 -.-> n138
    n132 -.-> n138
    n135 -.-> n138
    n139 -.-> n144
    n139 -.-> n143
    n140 -.-> n143
    n145 -.-> n159
    n146 -.-> n159
    n146 -.-> n153
    n147 -.-> n153
    n150 -.-> n153
    n154 -.-> n159
    n154 -.-> n158
    n155 -.-> n158
    n160 -.-> n174
    n161 -.-> n174
    n161 -.-> n168
    n162 -.-> n168
    n165 -.-> n168
    n169 -.-> n174
    n169 -.-> n173
    n170 -.-> n173
    n1 --> n2
    n1 --> n9
    n2 --> n3
    n2 --> n5
    n3 --> n4
    n5 --> n6
    n5 --> n7
    n9 --> n11
    n9 --> n10
    n11 --> n12
    n15 --> n16
    n15 --> n26
    n15 --> n37
    n15 --> n45
    n15 --> n53
    n15 --> n61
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
    n61 --> n62
    n61 --> n66
    n62 --> n63
    n62 --> n64
    n64 --> n65
    n66 --> n67
    n70 --> n71
    n70 --> n77
    n71 --> n72
    n71 --> n74
    n72 --> n73
    n74 --> n75
    n77 --> n78
    n78 --> n79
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
    n113 --> n114
    n113 --> n115
    n115 --> n116
    n119 --> n120
    n119 --> n126
    n120 --> n121
    n120 --> n125
    n121 --> n122
    n121 --> n124
    n122 --> n123
    n129 --> n130
    n129 --> n145
    n129 --> n160
    n130 --> n131
    n130 --> n139
    n131 --> n132
    n131 --> n135
    n132 --> n133
    n132 --> n134
    n135 --> n136
    n135 --> n137
    n139 --> n140
    n140 --> n141
    n140 --> n142
    n145 --> n146
    n145 --> n154
    n146 --> n147
    n146 --> n150
    n147 --> n148
    n147 --> n149
    n150 --> n151
    n150 --> n152
    n154 --> n155
    n155 --> n156
    n155 --> n157
    n160 --> n161
    n160 --> n169
    n161 --> n162
    n161 --> n165
    n162 --> n163
    n162 --> n164
    n165 --> n166
    n165 --> n167
    n169 --> n170
    n170 --> n171
    n170 --> n172
    n70 ==> n1
    n70 ==> n15
    n70 ==> n0
    n70 ==> n82
    n70 ==> n95
    n70 ==> n109
    n70 ==> n94
    n70 ==> n130
    n70 ==> n145
    n70 ==> n160
    linkStyle 0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54 stroke:#9aa0a6,stroke-width:0.5px,stroke-opacity:0.3
    linkStyle 55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205 stroke:#8ab4f8,stroke-width:1px,stroke-opacity:0.45
    linkStyle 206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,326,327,328,329,330,331,332,333,334,335,336,337 stroke:#f1f3f4,stroke-width:2px
    linkStyle 338,339,340,341,342,343,344,345,346,347 stroke:#f28b82,stroke-width:3px
```

## directory の木 (D = declarative、P = procedural、S = share)

```
D client  34L  child:0 share:1 cross:0 in:1
    D client-db  33L  child:2 share:2 cross:0 in:1
        D compiler  9L  child:2 share:2 cross:0 in:1
            D parse  37L  child:1 share:1 cross:0 in:1
                P csv  23L  child:0 share:0 cross:0 in:1
            D plan  107L  child:2 share:3 cross:0 in:1
                P cursor  34L  child:0 share:1 cross:0 in:1
                P name  22L  child:0 share:0 cross:0 in:1
            S share  11L  child:0 share:2 cross:0 in:1
        D executer  31L  child:2 share:2 cross:0 in:1
            D dom  138L  child:0 share:3 cross:0 in:1
            D state  54L  child:1 share:1 cross:0 in:1
                D wire  16L  child:0 share:1 cross:0 in:1
            S share  9L  child:0 share:0 cross:0 in:1
        S share  61L  child:0 share:0 cross:0 in:10
    D client-ui  8L  child:6 share:1 cross:0 in:1
        D chat  29L  child:2 share:3 cross:0 in:1
            D compiler  9L  child:2 share:2 cross:0 in:1
                D parse  13L  child:0 share:1 cross:0 in:1
                D plan  23L  child:1 share:3 cross:0 in:1
                    P talk  6L  child:0 share:1 cross:0 in:1
            D executer  17L  child:1 share:2 cross:0 in:1
                D dom  33L  child:1 share:2 cross:0 in:1
                    D wire  26L  child:0 share:3 cross:0 in:1
                S share  2L  child:0 share:0 cross:0 in:1
            S share  13L  child:0 share:0 cross:0 in:7
        D drive  21L  child:2 share:3 cross:0 in:1
            D compiler  9L  child:2 share:2 cross:0 in:1
                D parse  15L  child:1 share:1 cross:0 in:1
                    P keys  8L  child:0 share:0 cross:0 in:1
                D plan  36L  child:1 share:3 cross:0 in:1
                    P list  2L  child:0 share:0 cross:0 in:1
            D executer  15L  child:1 share:2 cross:0 in:1
                D dom  83L  child:1 share:3 cross:0 in:1
                    P rows  24L  child:0 share:1 cross:0 in:1
                S share  2L  child:0 share:0 cross:0 in:1
            S share  22L  child:0 share:0 cross:0 in:6
        D excel  19L  child:2 share:3 cross:0 in:1
            D compiler  9L  child:2 share:2 cross:0 in:1
                D parse  9L  child:0 share:1 cross:0 in:1
                D plan  22L  child:1 share:3 cross:0 in:1
                    P query  13L  child:0 share:0 cross:0 in:1
            D executer  6L  child:1 share:1 cross:0 in:1
                D dom  30L  child:0 share:2 cross:0 in:1
            S share  7L  child:0 share:0 cross:0 in:5
        D form  19L  child:2 share:3 cross:0 in:1
            D compiler  9L  child:2 share:2 cross:0 in:1
                D parse  9L  child:0 share:1 cross:0 in:1
                D plan  22L  child:1 share:3 cross:0 in:1
                    P row  4L  child:0 share:0 cross:0 in:1
            D executer  16L  child:1 share:1 cross:0 in:1
                D dom  24L  child:0 share:2 cross:0 in:1
            S share  7L  child:0 share:0 cross:0 in:5
        D plan  19L  child:2 share:3 cross:0 in:1
            D compiler  9L  child:2 share:2 cross:0 in:1
                D parse  12L  child:0 share:1 cross:0 in:1
                D plan  25L  child:1 share:3 cross:0 in:1
                    P date  19L  child:0 share:0 cross:0 in:1
            D executer  6L  child:1 share:1 cross:0 in:1
                D dom  37L  child:0 share:2 cross:0 in:1
            S share  7L  child:0 share:0 cross:0 in:5
        D slide  19L  child:2 share:3 cross:0 in:1
            D compiler  9L  child:2 share:2 cross:0 in:1
                D parse  11L  child:0 share:1 cross:0 in:1
                D plan  24L  child:1 share:3 cross:0 in:1
                    P grid  23L  child:0 share:0 cross:0 in:1
            D executer  6L  child:1 share:1 cross:0 in:1
                D dom  35L  child:0 share:2 cross:0 in:1
            S share  7L  child:0 share:0 cross:0 in:5
        S share  121L  child:0 share:1 cross:0 in:26
D core  137L  child:2 share:2 cross:10 in:0
    D compiler  9L  child:2 share:2 cross:0 in:1
        D parse  23L  child:1 share:2 cross:0 in:1
            P check  8L  child:0 share:0 cross:0 in:1
        D plan  18L  child:1 share:2 cross:0 in:1
            P side  6L  child:0 share:1 cross:0 in:1
        S share  2L  child:0 share:0 cross:0 in:1
    D executer  57L  child:1 share:3 cross:0 in:1
        D tree  32L  child:1 share:1 cross:0 in:1
            D wire  51L  child:0 share:1 cross:0 in:1
        S share  22L  child:0 share:1 cross:0 in:1
    S share  32L  child:0 share:1 cross:0 in:7
D hono  27L  child:2 share:2 cross:0 in:1
    D compiler  7L  child:2 share:2 cross:0 in:1
        D parse  19L  child:1 share:2 cross:0 in:1
            P path  6L  child:0 share:1 cross:0 in:1
        D plan  16L  child:1 share:3 cross:0 in:1
            P guard  6L  child:0 share:2 cross:0 in:1
        S share  7L  child:0 share:0 cross:0 in:2
    D executer  38L  child:2 share:3 cross:0 in:1
        D auth  51L  child:0 share:1 cross:0 in:1
        D relay  41L  child:0 share:2 cross:0 in:1
        S share  4L  child:0 share:0 cross:0 in:1
    S share  46L  child:0 share:0 cross:0 in:9
D server  55L  child:0 share:0 cross:0 in:1
    D server-ai  29L  child:2 share:2 cross:0 in:1
        D compiler  10L  child:2 share:3 cross:0 in:1
            D parse  33L  child:1 share:1 cross:0 in:1
                P check  12L  child:0 share:0 cross:0 in:1
            D plan  13L  child:1 share:2 cross:0 in:1
                P body  15L  child:0 share:1 cross:0 in:1
            S share  2L  child:0 share:0 cross:0 in:1
        D executer  33L  child:2 share:3 cross:0 in:1
            D claude  32L  child:1 share:1 cross:0 in:1
                P sse  38L  child:0 share:0 cross:0 in:1
            D sandbox  16L  child:1 share:1 cross:0 in:1
                P wrap  22L  child:0 share:1 cross:0 in:1
            S share  9L  child:0 share:0 cross:0 in:1
        S share  33L  child:0 share:0 cross:0 in:9
    D server-db  35L  child:2 share:2 cross:0 in:1
        D compiler  9L  child:2 share:2 cross:0 in:1
            D parse  42L  child:1 share:2 cross:0 in:1
                P check  28L  child:0 share:0 cross:0 in:1
            D plan  9L  child:2 share:2 cross:0 in:1
                D sync  64L  child:0 share:3 cross:0 in:1
                D write  72L  child:1 share:4 cross:0 in:1
                    D table  54L  child:0 share:3 cross:0 in:1
                S share  44L  child:0 share:2 cross:0 in:3
            S share  16L  child:0 share:1 cross:0 in:2
        D executer  80L  child:2 share:3 cross:0 in:1
            D sqlite  52L  child:2 share:1 cross:0 in:1
                D page  106L  child:2 share:1 cross:0 in:1
                    D store  105L  child:1 share:2 cross:0 in:1
                        P codec  78L  child:0 share:1 cross:0 in:1
                    P frame  15L  child:0 share:1 cross:0 in:1
                P guard  18L  child:0 share:0 cross:0 in:1
            D tree  59L  child:0 share:1 cross:0 in:1
            S share  6L  child:0 share:0 cross:0 in:1
        S share  119L  child:0 share:0 cross:0 in:16
D test  6L  child:3 share:1 cross:0 in:0
    D test-ai  5L  child:2 share:1 cross:0 in:2
        D compiler  6L  child:2 share:2 cross:0 in:1
            D parse  5L  child:2 share:1 cross:0 in:1
                D tmp  2L  child:0 share:0 cross:0 in:1
                P tmp  2L  child:0 share:0 cross:0 in:1
            D plan  5L  child:2 share:1 cross:0 in:1
                D tmp  2L  child:0 share:0 cross:0 in:1
                P tmp  2L  child:0 share:0 cross:0 in:1
            S share  2L  child:0 share:0 cross:0 in:3
        D executer  5L  child:1 share:2 cross:0 in:1
            D tmp  5L  child:2 share:1 cross:0 in:1
                D tmp  2L  child:0 share:0 cross:0 in:1
                P tmp  2L  child:0 share:0 cross:0 in:1
            S share  2L  child:0 share:0 cross:0 in:2
        S share  2L  child:0 share:0 cross:0 in:3
    D test-db  5L  child:2 share:1 cross:0 in:2
        D compiler  6L  child:2 share:2 cross:0 in:1
            D parse  5L  child:2 share:1 cross:0 in:1
                D tmp  2L  child:0 share:0 cross:0 in:1
                P tmp  2L  child:0 share:0 cross:0 in:1
            D plan  5L  child:2 share:1 cross:0 in:1
                D tmp  2L  child:0 share:0 cross:0 in:1
                P tmp  2L  child:0 share:0 cross:0 in:1
            S share  2L  child:0 share:0 cross:0 in:3
        D executer  5L  child:1 share:2 cross:0 in:1
            D tmp  5L  child:2 share:1 cross:0 in:1
                D tmp  2L  child:0 share:0 cross:0 in:1
                P tmp  2L  child:0 share:0 cross:0 in:1
            S share  2L  child:0 share:0 cross:0 in:2
        S share  2L  child:0 share:0 cross:0 in:3
    D test-ui  5L  child:2 share:1 cross:0 in:2
        D compiler  6L  child:2 share:2 cross:0 in:1
            D parse  5L  child:2 share:1 cross:0 in:1
                D tmp  2L  child:0 share:0 cross:0 in:1
                P tmp  2L  child:0 share:0 cross:0 in:1
            D plan  5L  child:2 share:1 cross:0 in:1
                D tmp  2L  child:0 share:0 cross:0 in:1
                P tmp  2L  child:0 share:0 cross:0 in:1
            S share  2L  child:0 share:0 cross:0 in:3
        D executer  5L  child:1 share:2 cross:0 in:1
            D tmp  5L  child:2 share:1 cross:0 in:1
                D tmp  2L  child:0 share:0 cross:0 in:1
                P tmp  2L  child:0 share:0 cross:0 in:1
            S share  2L  child:0 share:0 cross:0 in:2
        S share  2L  child:0 share:0 cross:0 in:3
S share  267L  child:0 share:0 cross:0 in:55
```

## 領域ごとの行数 (declarative : procedural + share)

| area | packages | declarative | procedural | ratio |
| --- | --- | --- | --- | --- |
| client | 70 | 1202 | 447 | 2.69 |
| core | 12 | 327 | 70 | 4.67 |
| hono | 12 | 199 | 69 | 2.88 |
| server | 35 | 908 | 455 | 2.00 |
| test | 46 | 117 | 36 | 3.25 |
| share | 1 | 0 | 267 | 0.00 |

## 子 package への edge 数の分布

| child edges | packages | 該当 |
| --- | --- | --- |
| 0 | 96 |  |
| 1 | 33 |  |
| 2 | 45 |  |
| 3 | 1 | `test` |
| 6 | 1 | `client-ui` |

## import される本数の上位

| package | kind | in |
| --- | --- | --- |
| `share` | share | 55 |
| `client-ui-share` | share | 26 |
| `server-db-share` | share | 16 |
| `client-db-share` | share | 10 |
| `hono-share` | share | 9 |
| `server-ai-share` | share | 9 |
| `client-ui-chat-share` | share | 7 |
| `core-share` | share | 7 |
| `client-ui-drive-share` | share | 6 |
| `client-ui-excel-share` | share | 5 |

## 規則の外の edge (兄弟、祖先以外の share、子孫の飛び越し)

| from | to |
| --- | --- |
| `core` | `client-db` |
| `core` | `client-ui` |
| `core` | `client` |
| `core` | `hono` |
| `core` | `server-ai` |
| `core` | `server-db` |
| `core` | `server` |
| `core` | `test-ai` |
| `core` | `test-db` |
| `core` | `test-ui` |

## 循環

0 件

## 外部 package への依存

| package | externals |
| --- | --- |
| `client` | y-partyserver |
| `client-db` | react |
| `client-db-compiler-plan` | , page, names: cols, rows: rows.slice(part * BATCH, (part + 1) * BATCH) }))
                return cols.length ? [...sends, ..._show(snap, page, 1, _IDLE)] : []
        },
        meta: ({ key, value }) => [_send({ type:  |
| `client-db-executer-dom` | react |
| `client-db-share` | yjs |
| `client-ui-chat-executer-dom` | react |
| `client-ui-drive-executer-dom` | react |
| `client-ui-plan-executer-dom` | react |
| `client-ui-slide-executer-dom` | react |
| `client-ui-share` | react |
| `core` | yjs, zod |
| `hono` | hono |
| `hono-executer-auth` | @auth/core, @hono/auth-js, hono |
| `hono-executer-relay` | @hono/mcp, @modelcontextprotocol/sdk, hono, partyserver |
| `server` | y-partyserver |
| `server-db-compiler-plan-sync` | _mark, _meta, _style, drizzle-orm, sqlite_master |
| `server-db-compiler-plan-write` | drizzle-orm |
| `server-db-compiler-plan-write-table` | drizzle-orm |
| `server-db-compiler-plan-share` | drizzle-orm |
| `server-db-executer-sqlite` | wa-sqlite |
| `server-db-executer-sqlite-page` | wa-sqlite |
| `server-db-executer-sqlite-procedural-guard` | wa-sqlite |
| `server-db-executer-tree` | yjs |
| `server-db-share` | yjs |
