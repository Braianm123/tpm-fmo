import React, { useState, useEffect, useMemo, useRef } from "react";
import { createClient } from "@supabase/supabase-js";

/* ============================================================
   TPM FMO · REFRIGERACIÓN — V2 (demo de presentación)
   CVG Ferrominera Orinoco · Servicios Industriales
   Novedades V2 (benchmarking CMMS/HVAC 2026):
   · Checklist de preventivo por tipo de equipo
   · Lecturas de temperatura con rango objetivo y alertas
   · Trazabilidad de refrigerante usado por atención
   · Ficha técnica ampliada (marca/modelo, gas, año)
   · Registro del técnico que atendió
   ============================================================ */

const T = {
  bg: "var(--c-bg,#F2F2F0)", panel: "var(--c-panel,#FFFFFF)", ink: "var(--c-ink,#141414)", inkSoft: "var(--c-inkSoft,#5C5C58)",
  line: "var(--c-line,#DAD9D4)", steel: "var(--c-steel,#4A4A46)", frio: "var(--c-frio,#B98600)", orange: "var(--c-orange,#FFB800)",
  ok: "var(--c-ok,#2E8B57)", warn: "var(--c-warn,#D9A404)", danger: "var(--c-danger,#C1272D)",
};
const display = "'Barlow Condensed', 'Arial Narrow', sans-serif";
const body = "'IBM Plex Sans', system-ui, sans-serif";
const mono = "'IBM Plex Mono', Consolas, monospace";

const LOGO_MANTTA = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAA0zElEQVR42u2deZgdVbX2f2tXnbmHJJ0EAmGeI0MELnwgQwSSIBqmkIBeUSMIfF5AIYCCKFfBCQlgiCB8ahQHIAECiSAhjCIik4CMIsgMMnSG7j5z1V7fH1WnT50p6U5CEiD1PAe6O32qT+299hre9a61YP21/lp/rb/WX+uvj+QlCrJ+GT6Cl56Hqez83efhsl4QPhrXlCk4jql8N6Zt//33bwMQgTlTcNav0IdY3T9yJbHKNxcct8mkuy8e9t6/r+1876qzRp4Ho4cBqCJT1gvCh+uaMwVHQgV/wG6jxt/y4+G3LZmXUV0kqgtRXZTQP1867L2fTd9kUuU9obCsNwsfdHWvWtnE7buu/d6G5z13dbunf3FVb8UWb8Z6C7B6KyW9V7TvlowumjH8tk/tucn4iln4sPsH8qH17hVEUIBffWOTSWM27Zu958dyXRSLUMJXxOmPAQR8i7oGaHPkhVfS/pOvZM4/8twhs+C5bmNg8mScuXPx1wvAOv48V56Ae9JVlBWYOm7UxFOOKJ2225a5ialUAQpa9sF1mj23AQ18AN84OCQSPPhMqnveXxKzfnzN2+cDvioSmhJdLwDroLq/4QZ8awN1f+nXumcftmdh0uYbZbF9Vn1fcF0EFNHaJVBVMIHKV8D6oo6oT0pc30/x95fTt8++NTXjipteux2BK79C7MSr8D4MgiAfLnU/xfnB8fefe8he+VN22bqvi0JZ/TJWRJzKwRUBbOWd4bFH0RqpCH7bKuo46pE2sTfeSXPrw6kFJ1zYNQ2e63YMXDMZZ+oH3CzIB13dn3gVZYAzJm8y4dhDctN33rQwAZOFAr7Vqvcf6O5wk21E74uAao0QVH5U+b9VfMfFkIrJky+ku299IHXZN3+x7wUw11fF/O//wne/W73regFYA2Hd0dfjq8JGG23f9cMvd8+euEth0gbDs5C3Zd/iOibQDP0PWcH9VEHBtyAqGAOeLziOIqaqBVSrqyMayIxafCeJg6Z4/j/p2+f9NXXxN3/++kKAK0/4YJoF+aDZ+TlzsIG6Hz3sF2d5p+y7S/7UbUfnhpErq+dhHYODBA9WIwASHG21YK3iJAGJ4fsGJ1ZG8xZrBRMRAiTYfDR0EhV8H3VdPNqcWPeSFPc+lV544W+dGQ8+99YiEbjuqA+WWZAPEIrn7n5ioO5/eMImk/bYNjf7gI/3daFFKOD74JjI00jkwFce1VpwkgpxhwefTHPxjTHees/wxQke0w7KYxIl/L7g6BtT7yxWLwV8xboxIO2ap15I+Q8/nzn/yz8KwkZVZOpUzAchbFznBWDOHJyjjw7U/X5jNxl/1tH56fuMyU3sbC/0q3tjlv8cvhXcmEKb4dU3Mlw4J8Gvb4dcUUm4QrEI++wM533BcuBufVAq4eUCq2Gk9cr1h41xHJwEf/5HuvvZ19umnTTjtQUVWHldDxvlg6HuN+q69nveyWM3L3x7u81yDn2eln3BdcJtiOR0NfJUng+uAckYlvamufK2BJffHOP1d5VhHRbPh5KntCWFZTnBEcOR+/icMbXILlvkIO9RLoX3ME00gYAgWB81Rj3SEsvn0zz6QnLhZQtSl8y54/WFAvx8HfYPZF1H8a4+Z5NJ24zum/1/xmS7KJWwJXwUxxgJPPXImlY239rgazcDXiHB1XemuehGw7OvOwzpMMQceHeJZdQwy5CM8uwrQme7QyIhLF6mtCd8jh1vOf2wEpttnIW84vuCY7TBFAR/UkKBU3VdoM3IS29muPGBxIIzZg6fti6jibKuonjHThw98cRDC6fttnl2YjJVgLyWfcV1JNjzSpgWvWxo85004MRZ+FCaC37n8pdnIJ0W0glY0iekE4ajx/mcfliejTstv1iUYtYfY7z0Dgxr80FhcY9ldJfh65N9TvxMgbb2PLZHUR+q6WRpEAcbfDzfcdSQjMtjz2e65z+Quux/f/3mBesimijrIoo367Tu2ZP2LEzadMMc9PnqWQJ1H9XvaP+3qmCt4CYUUi6P/DPDhdclWfCAoGrpbLMszQrlknLIfwnfOrbMXmP6IO9BGWgzvPlemouvT/GLPynL8jBiqFAuQ0/WYezWyplTSxyzbw4o4fUFgFKN11mniSyCqPomiYOmeeKV1O2/u6N9xkXXvXz7uhQ2yrqE4l1w/H3nTtorf8rOW+W6yJfVK2ONCcAcQQJorj+uBxvG8zEXyBj+9XKKi+eluOYeh76C0NWh5EvQm4U9tracNdVj8t45MEW8HIgJ1InvQywOJFwefz7Fhde73PS3GFaFYR1CXx7yRdh3J4+zjixx8K550DJeAYwjoaOojSurgu+jjqseGSf29rtpFj6cWnDyFZtN6+19uNsIXLuWw0ZZF1C8b31hkwmfG9c3fczo4gRMHptXXxGnJiZHEEuI1kkA8zkgbcKSJSlmzU8ya4HhncVK1xCDVVjS67DtJsL0o0p8cVyORLwQePeAMZUwMdDJVsH6ipsE3Dj3PpPmwjlxFj0qJGKQSSlLehRrfY7YC84+pszHdyhA3sMvKMaJmiTpB5IEsKpoBE185uV098InEpedfun+ax1NlLWB4h1zPb4NUbyLju+efeAu+Ukju7KQ1bJnxXX6wzqt0bCC4IfYvZMB6yX53T1pLpob48mXlCFtFsc1dC+1DO8Q/mcSnHx4luHD8mivYn3BWQHXxwb6G9OmIHFuuD/DD37v8vfnlfY2IRWH95YpQ9ocjvsUfO2IHBuPzEKfxfMC/0BEUKtNwkYB1DcJHJwUL/wnefsN92XWKpooawvFm3V66ZSDPp4/dbtN88PIeur7gbpv9X61wctJASbOrY+m+cncJPc/JaSSSjoJ3Ut9XAem7KN8c2qRHbbMQd7HKwvuIEle1gYRhrQZsn1xrrw1zU9vNrz6NgwbajDGsLgHNhupnPTpMidOyNPZWcBmNXBEpRE8woRhow3DxowTW7w0yV1PZhZ+/2pnxuMvrHk0UdY0ivfd4zaZtMe2fbMP3j3fhRaweXykmrSpR/KsDV5uAki6PPR0iu9fG+PWBx1c1zC0XejJCp4HE//L58zJRfYZk4dyKYjhHWmIFgZz+R44rkLa4c3/pLjsTyl+eZvLkmWWriFQLCtLeywf20w54yiPLx1QALeI7QsewpjKKmvD0vsWG9w7Zp58IeU/9ELy/ON/5M6CN9cYmihrKmmz546jxp9zdGn6vjsWJg7tzAXkDItrwiC6YZM0SNK4rkLG8PLraS6al+S3i4S+gjK8w5ArQl8O9hoD3zqmzKf3zIJfwssHjpkY7Y/RV/ZSDRzPfkexzeWZf2f4ydwk192jlH2frg5DX07JFeDAscI3jy5z4G5Z8Mr4OTBGahJNES8x0GxKEC24Cf78j2T3468kp33t0rcXQMBN3P3E988syJpA8X73He/ksVvmv/2xLQsOveUKLUf6M7FR7D5cbNcAGWHpshQ/vzXNFfNdXlsCw9sDBG/JUmWLUcL0o3yOn5AjkSqgfYrVFdv5Aex6/wfSiv8hwb2tVhzFGHc/luL7f4hx1+OQTAmdGcPSvkDkjtxHOeOoPGO3zkPBwysFYaO0SDBYixoXj5TE+rIpHnkxvfDym2Mz5t4VmIW7voP7ye/ir25BkPcTxfv59I0mfWyz3Ox9dsp3US7il/BFxKmETVqnGW3oAzsZwS8l+M2dSWbMi/HMa4ahbRBzoLvHMLzD57iJPqd+usgGI/Jozse3wcav6gNpCC2HB7QftYnCv9aCWsXNAOUE196fYsaNcR57QWjLCMm4sHiZJZ2wHHuQz5lHFdl0owL0+gE87YQ319odUAnCRtdRaHfk36+l/KdfS59/6DeHvW/cRHk/ULzD9h098dRDC6ftuX1uYiadr6p7E65nePQrpz8AcsBNBQjenx5K88Nr49z3NGRSlvakobtXSLqGoz9pOfOoLNtuWoCsT7msAclPVv1RVFsfrpr7S0VTBUkIt03IZxP86s40M2+K8683YGi7BYHFS5XRI4STDy3zfw8p0NFewPYFqt+YimMYzT9XuAfqOzEcknEefCrVPfe+5KwZ1+13fhg2rjY0UVY3infJqd2zJ+1ZnLTVRlnI+lq2VXXfzNO2Ftx44OA98lyaH18XZ/7fDMZAZwaWZS2lEhyyB5z9WY+9P9YHJQ8vHyxgLeOncRMHJRghWSR62gdyL88n8FXaDW+/l+TSG9NcdYuwpA9GDDEUy8qyXmWnLYVvTCnz3/vlwC1hewMuonFqvV+t+B6KCvgmKW65lOYfbyRv/92d7TMuXY1ooqyiqZQKinfuF+4/d/J+2VPGbp3volBSvyxWRCOUrNo1tj64IYL3yhtpLp6X5upF0JuH4Z1CrmjpzcLu2yjfmFrmqL0LYIr42SAzZ0zthq+qACgB7Ufqs32R99f/raaCEFPIODz1rzQ/nJPg+nsNVmBYB+QLQr6ojNtZOGtKkfG79YHn4RdCRzEEubSGzSKUfTTuqkebib21OMPCh1MLps0cNo3egJt45CqYBVkFwVGAEz6zyYTjDs5P33XL/AQ3noV8wLkXCVE7qU3V+j4YEUybsGxZgituTfKz+XFefw9GDFGsNXT3WLYaJZx+hMe0gwqkUrkgvo4geCIh2kbo6cvqsf39Ppo03lMjurclfhCahliIKN71eJofzU1w5+NBMqo9HSSa8JXD97GcNaXErtsFjqJfEIxbYSJpnVmIoInJuDz5Qqr7lofTs86+cp/zYa4f3ZP3VQBC/1gOPnhY2xFjnN8dsnt+0uiROcjbshdy8UBCinWg4vodPA0cPLw4V9+V5sI5Lk+/JnS2QdxR3l0mjBhiOOHTPqd8Os8Gw3MBwubT0rNfHba/wQxEFn6wAqAVokiYmnTSgE1w/d/auPC6GA8/79OegXTM8O4yS3tS+eJ45YwpeTYZVYI+j7IHMan6GkS0qA38Jd9N4mDTPPNWatHND6QvemzJa3eOGYMOFk4e9OpdeSWxE0+kfM35w885Znz2+yzJl/0yxlQqbSq4fcXTV8HTyomIccdjGS68Js6dTwjJpKUtBYt7IGZgyn6Gb07NBQhe1qdcDsNBWUOb38QhHOzf0MgaAHie4hjBtEOuL8EVt6SYeZPLq+8qQzoFo8Hzb7qB4dTDfb4yIUdHpoBmbUBha1KYZgWsj7oiZbqc+J0PtuUOOm2DDVX/2TdY59Bd2QWKG42TK1ssakQciTpQlYSNLzhxJZZyePS5FD+6LskfHww8wpFdSk+f8O5SZfxYOOeYIvuPzUOpjLc0cIxcV6r2pqVt15WyZCva4HrbL82QqhYdJ6K/EgudOq8HkqbA9Kkljtk/xSXzEvxioWFx3mHkUENPFs64Svj1bWmmT07whXE5nEQJm1XQWrKqCdjM4vvEnJznJ51yGfzQHxvcYgxeAB4NIdKyKIihYW2qG+MMMbz+nwwXz47zq4VCb14Y3qEUPeWdJYY9t4Uzjipz5J45cIp4vYF/4LpRPKbVMy3/WRucw4qNb7HhrQSieWioAxQw6YeBnbAGpbzMsnFnlotOKnLsQSlmzEtzw32Bphg51PLCOzBthsPVd3Rw7hfKHDA2D6UitiiN/MTATDi+XXlVuNIawGJrFyKavxOhRIKfX9/GzHkuL79jGdqhdBrhncWWLUYJF3ypzFcm5kgki9hei9UKQNLcSom0WnppbcZb/mBwJmTlTE3IKdcqcGBEMS7YsmBLHrts3svVZ5WYNj7J938fmMVUXNhwuPDA88Kkbyc4fO845342zw4b9qFlWN1Wz2V1IAlaFxsmHE6/rJ3L5zsMGRbk5xf3KMMylm8eY/naYUU2HJmDrOL1BJk6U3PapP8EqTbfdo38V8JYIFCT0lo1S+tNHYgpqD6iLBc0qvmQWk0GVe5lDBgEWwDNFfnkjiU+eX6AKF54g8sTLxo62oSYa/nDXfDAkynu/rFls+FZbDkIg2WdEYB6pWwg3+dyx+NKe6fFMUGm7ksTLGdMzrP95nnI+vg9gnFq07RSqc6MC+KaCCavTTS/1HwvqlAIGUPS8tAH9rxp9mkQYVAMJO6AtjIHEk0iVH9csDW/bgTUEbycIlLgmANLTNorzi8XtjFrvsPbSy0bDBVeesfywD8dNtsYtCSYhr+pa14ATLMPUKmgESUeD9z3pb3KD77kc9a0ZbC0jLckPAER3L4KCSsm7TBr/lDuekxJJMHTSkwc3FwMNWQLEaVUFLbfTPn+5/sQr9zoxA0k3mmsJGlSXwBOBu55oo2ZN8VJJBS1EnmbhsInaJjrCD6vkEoYLvpSlpEdOdSv5iiFwPSpQrlXyTgFTp1a4pDd29n/zDjZouK4wXNXehnUICurCIEMXgB2ayoBjVZZDEaCRdi4s4zNBkBHzA1VfSTjVkkLWg0+0cP/cpl3n08iLXhWak+aSPUUV0ytwE0PKAfsnGL8rh5+TiPM3WafTQYLEYEESJ3nJ/jeHxLc/YgQSwm+bTzooRHrJ4H4nqEjLZz/OVOlHZnaKEYkCIWtCrrUMiJTJBWP0VeUAOjSSGpyNebwVs0E1Dx1XUFeRM15YeJDTbj50iRLH/HyMglLLCUMaQPP1yZYW+2RdhxY0gMz56c4aNcCQmnwTtzybLoE6J7bAbfen+QvTwsjRgjWal06WxqcIwnf25ZSRGz/RgahZRPzooF29PwKrzBcK31/MA/D6nYCIguqEb8gAIUCR0hakC4q6s23wcZ7lurX4cv3ApZO9GelktKeNtzxhHDPP9KYtAlOZiu/THWAoE6Qou0X5HKcS+bHg021Afbv2+rX0c/k+QHb2LfB85T9EB1sdnaaXI6AMSYsTtVqS0uVRrO7ChrBrCwO0F+FUb/5OniXpF8otFbxqkbi6YChhxUJmSZSg5EaA2VfufjGGNbGkIpQDeakt7L9PpiM8McH0tz3D+hISZAKbuLwa0sNObiN0v4IR1aswXStaADT/3atSKmtJlQ0KhHV+uxBKJKIK68SOlb1r6oGKXvKkJSy8BFY9EgSk6kSTILUauB3iMoKwaAadguKGCgVYlx8o9Of4xBpvE+9EPT/3fonH4BJUgKfQ0Ur1Ko6GZIGjGSNCoBptmnhZ7L99XI6SAJG2KlDm58X6c/Waf8ZqQpCIHxW4eJ5cawfD1FEXc4H15pNanX6nYyw4ME0f3laaEsF6n4wB1BrKggHeA60BaZQHxLruuIDmFAUTWPojpVB6i9p+hNpcs6ipsCzSkdGuOtJ4fa/pzHpsBNIGCk0Z+c2OotRgTAGSqU4M2+OhRFM7enWAeyDRE3jAKWgHtaX1lDo2hEAW2/wtfp9oPGr3rpKdNGaOP6iNU6u1ItG5ehXVUAzb616T4GfLnCxNhGobGklXNKgyqubr/22f/4Dae5/VmjPmH6zsrwDqMsL1qS2rrh1qrOi46QmNa01pkXXdhQgYRwukRNWJTg2KEEZGEdfVeti64rKr3fs6jVB0P6lMy3c/bhh0SMpTEaw/sB1b7+2CKOXUiHBzHkxXKfWix+46l9N5Dulvia9+jJrUgB2G9g7JXKSpH6zonbXRMk3wRNVOPTKQMydRhVAv6hYFS6ZF8P3YoNwkjRi+wWTEW66P80DzwntKfpDSxlAekSiwdJy/J3lWr9QOwlV4KsioLJ6goBVDAMHaccHHsKYQRKcbE1c7PtKe1q560lY+GgKkwk2TwchBsZRCoUkl97k4DgalHtXOIJRr3xQlJsBjqeQZl9GyZWy2jTL6gWC6sKYVp+vanclDPHqNkdXJrzRxjhaDD+9KY7vxatY+kDifhtUHc+7P86DzwttacWPIEuDsb4hkNufsRz4Y1So89oCv5DVAgmvmglo8GilaYJIBnlYtEL0rNh1FO3HHaqvekwx6tBZH9rTyj1PCLc/lMSkBevXdwRtLkDGgUI2zk9vihGLVW1/FE8wNUjIikJdZVCZqQjmrzWwUBPxW6thYHh0K7mdWn6IrBj0qLxRo+iXNpywVnfwVWoksbJB/YJggw2/5OYEfjnUAiq1rmRdaOhZMGnD9feleOhfQntKsNq6VVgVEGy+RbJaeNgykJBsTQuAbeKa1ge9oUPWTDlEcwWVDZTa+KnG4a2TCFVIxys0KdOvbKNcQd8GNOx7nhT+9HAq0AI2jBpDYbH9FkewCMaBfC7OzAUxErEg4dMqWvB9oT1lcBtjzboFlkHEDdq47Ro2RpLVX96x0k6gsa39muBQt46ZNBrhSm0DCESaj/KKSIARyOWVT4xR9t4esnkbpH9b4A2I8NP58TAiiKrWSkeIqtkwGcP1f07xyL+gLQW+bY4Ulj2hM6N88aCg8kfELNcXWuHe1zt3NV/b961jxCpGkLUPpxqBu6Rqk6U/5y21GxNJjUYA9NYecOQ760PSLfK1I4oh8OQ0hXWtD21p5d4nDX96MNQCftgfqJKECnsPGUfJ9SWYOd8JT39zm+4IZPvgyP0se++YI5entsUsjcJeUzSwHCdOm/27RKl30i/A1XXTtYUESsWRr4ErKx6+RSPZvCoHpEalR/V8xadYzoA/AYwq4io9eZi4d5FP7RH0CXCbuPpVTWP5ybwYpWIs3KzAP6gIqfUVkxHm3pfg0ReFtlTQh6hhwUQoK6RSlq9PKiC+jzgGibipEgUvoySe5UUiDazkqsOqlTdGQuMoKCpG1lYYqLVYtdQ7gc1oVk3iWGkCASgtUD8Nf01wHAecEtMPL+KVPEo2KMIQlZobB4QM+MuTwi0PpTEZwfdr72ocyOWSzJofIx4P+gA0xweE3ixM2Re23KpIb64RmJHlkWe1CeQ4UJBEI9yJFuVrazgKaPXI2l/AUE9a648Y6plERBgyKk2dy/4ksASW1TECfbDfdjm+MSUoFV/WJ4gJe85EHTMNGkjNvCVBuRTvrzFEFM8qkhGuvSfOoy9Ce7K5+heg5AvDOgxnTi6hZS/EMZr/cn0OQlZyfUWb0dpq+yetvVxAv/8iTWyfbS4g0swESu1+r0i4NQRnrOCVPH705V7uu6TM5P2UbAF68sGpNuF9rRU60spfnlLm/zWJSUp/WtdxIduX5LL5Lom4hqe/sfGjcYS+Pvj8OJ8dt84hJTBiV8gqap7e1QGQU6SR0y6rlxGy0kCQqWGprqB6Ruuw7X5AW5pgSNI0itaWPd0C+pTNe+y+1VKu+9ZS5p9X4hPbK0t6fLIFcBwJ2LkKBuXiG+NkswkcN0D9TJtwzZ+TPPFvQ1t4+hv3Rih5QlencvJnCtiiT3WgnKx6+WWDSdDWy1m/PGYt5AICFal1eijqwZu6OLFi1BtptKJSFXJtBqkoFhM6Q5EFM2G04QSNGm1OKC8rMvHjS7njgh5+e4bHTlvA4qwhXzaIWNJJ4clXXF56x8G4wW2yvUku/2OMVML0F30ogsVUev/iOpDNwpcm+GyzRY5SoTbD2ZK2pbUUtwETbaVVEYxEiC6rTgtfTVDwctDMJkw3VUWtHaSx0UafoN/FqBI3HQdKOfBLBT4/oYf7ZmSZ9VWPUUMs3T3C0l7DZ/ZSxmxVopgN2D5XL0rz2ItKJhmQShrdD6FYho264OuTCmjB9lc/r1gDRDwAYcWoaFT7hRst+v51dTLvR7upaPqzqgkauQBN6ViiTZ2FWhbgcmBWK7hxl0Sn4PVYEn6O//nMEh64MM+3P+ez+QbCqYcWMHg4MVi6JMGsmwNU0dcmyCaC6wi5HBx3cJnRGxXwilJ1IlVYEaW83nnTFR0cqUIG0oD1ams/gzVRF9CfDjaNCfuWXkBEiS1nsbSpEPRPZmhBlKvrMpYy/PaOdtozypHjclAqkV9iGZnp43tfdjllUowhsSJer+IOM/z+hhTPvC4M74SyV92l6ASxQlnYdEP46iF5NO8jRmiZpGuq82S5dYoN/xa+zECY3y1IUmvBBERYqk35dY0ITyOzViLqfgWOVAvelcGy67Zljr80wRHf6eC+p9pJDXGRhKG01DIine8vTVu2JMnPb4mRTpoQ9GnIS+MYyGXh+IkeG25YwisFVb5SU54lrQtQdCU99RpQTFY7HXzVCSE1zanq8G6VfkaQRqVFtbnJCFXe8iRZmnjltm5hjAE/Dzttl+O4gz1uulf4zHlJpl3cyVNvtREf4gBCuWQxaeGXf4rz1MuQaRL3B86WoVAUNh8FJ0zIY7N+f0cv0Sa1yk3UQUvnMET6ounpBpAnCGJbtaLoj6J0rfgAdmDGR6TxRAcYvDTmBIjUAQyEjthkccUImvU5aUKeUSMVcQ2/v9vlgOlJTvlpOy+8nSY5UujtSXLFrTHSSW0oP9PI6c/n4ZRDPTYYWcAvh6KsK3kCB8JyUo2YfG3UAPW5cl1rrGDTHOAJj4dKJIMRkXIJ27FrDQFUm8DFA0ig0Yz2r/gF2GrTAl84KGg1N7xTKfkwa77wiTMzzLy+i5/c3M5LbzskYzRP+RohX4TtNlO+PL6Azdvg9GutR7+iI2C0OTOgP3+ispyCEa0LAqlLBOk60B+gXhpNbRyoUXpYhQWm9Zz3aN2DVH2+FThXGlW9YfsXRTFG0LLPKYcVueZelyW9SsyFEUNd8mU4/ecOybjSkVasbTyWiuCKUChY/ucQjyFDCpSXhX0NpbYvgQ74wGuNzyLNkl6VbFk4szAaR0nE6xStVb6y9qBgHVxcGkH/pN5GSn3OYIDMu/r3hHWCtihsvGGeLx1YpjcXJImCMXJKZ8YScxVrbdPPbwzkCjBmC+GLBxSwWT/sQzx4PF91OTUJYSeUViVkVdS0xWETWcs4QA3QrU3Fugby1+aOUeU2QYcXbfQTxDb1EKXFiquGjRlyPid9qsjmGxoK5eADWBswhVSpabhrIy8jUCzBaYd7dAwp4HvR06yDUo4rcpMkAo/XFKg0i7AkUn1lIgfQrC0BGEjntIhD18j50Loy51Y4uNS+ovdoIVRGwJaEURsXOPHTPr0FwTQRohrPG8EYoS8HY7dSPjcu6FDqONUmFtqEuDJwmdAVA2GtwC5pveZrJQowrf56DYlFqu3Xidp/bUr20OXiAI2UKW3ap6KKOBoDts/n+PE5thhhyRerrWYbN78qSOWS8LVDy6TT5YA9tJzmUiv0A0Sah8qsoLhco0CHbdCi6wYUrE2KFpowoKUlnCF1hMkWv9ekNrC/I4fU9fmrczm8MgzvynPiwSVy+XBoQ4t6fiPQl7Psur1y9H55bJ9f08uoVXcUGUDZdzN6yYo4Iaq1fdDqRqG36mi7Bilhy0naa5QLJVFKmLTs7N36kKy4Brdpvb4GswRsXjn+4CLbbwK5kvTPAdY6zSLG4PvCmYeXSKW84PTX8B4GgnvIwHkzDKTWQ1ecdRPWEh9gRYmA/kywLifzqY0EyAEX0C8fERERDIJfhq4RRU4+1FIoCjFHcEzwMuEr5hpyBWH/nWHyvjn8rB/wCJYLw8oKbXDFwRyYWav7V6FJp4XGw7B2kMD6TqE1sbH0P0CUFSsDEvkoOVKbWoLBFka7jmCzlmMPyrHdRpZ3lih9BaEnL/Tlg8mgPVko5XymH1EkFi8FrKAVVV9plShaY8giWsAM1qRGR+ioLN8BZG10CWtFCGlABXUFmax6NGMQOe9Bxr9C0Omjo73IOUcnuOKPLqm0RW1wLo1AqaTssInl4F0KaA4cVwbW9aH+7zR5FBl0cwwd+I5LNWu4FpBAaXT9tdojTzUghlbgTm1wIrRFR4hKuCU1hIiKvDgNC7vihXJF0Kzy+XE9fG6cU620iSB6BostBzi1YXCdBJfX8kEG6hZqbSPUmiIWWY5A2rXQKNKYFtrbNPKgtVnzh0GEUi07cddrhQFg49ZThHK1k2tk52yT3VqZuQEaFo8SHSErhoEApTVdUHUASnEVcQB3ldyHkLbS30+/wWwHuL6tfMqGUC1CCa8bSeIYcEwjj04ISJ6OU++IDkxfCVHnrUrpqiE2y3IaWonUdSnV8LNWx9dEXUeRYOi162hdx5MWTnPoNQbE1LoSe1OzjFXamFkrAmCrbr4uv5F7IhYsoFWpnanbvHkAuYLBKyhLJMDvta7W3jjg5aEvry2KTwaYlggrhZd3uFuGrOG3Jc9QzsMSgqaQtWCW9HcKLZXCDZXWIaIIqB8UpMbdAAJXFVBnBc+ia4MSFvXYG01ApVGjY+DV7jiSihP3SviFIGdvmjlRAniw9/Ye+QIk42H/YK3i4JVsX7kAu26r4Osqjb4aaHqnsb084Ambj4TJ43zi8XCziAz7EfoFIBkzpBJ+c3sd3rrsQyym0Gl44/kE+VI4e0ltpOVOdL11lYMDd/UPIQ3mBBVKFsRhaMbw4+sMT7zUyRlHFth1mzwUPfxSZfRb1cYaA+QtX/30Er56WJO5sg0NfBUKfuSf19QwdA0+a0HYZ/ss++ycqxL9ogWQWsccLljw64ZfmLAqGYh1GJb1xLnq9xkuXxCjrwjphLK0RwO+You+jLquzAsQAfWEVJvH/jsbfnmLgxkKCdfnunuFWx5IcuwBMc6YXGTzTYLJn55XnRnQPxyiCFqwK0S7ZGC+1Uq3hx9IAkw9Rcu2diA0zX3UfsdZI3G+rzgZ8Asprr4lySU3xXj61WBoZsyF/ywWNhsB/7WtRYtNnlcH3vt49QqAMS0K2YCSz2Un9bDjlu389CaXl/8DwzqCXfzZHx1ufiDD149KcdIheTIdeWyvBhOyHK1RzVIzQLGxD++aOu/Np4JFGI9S27FsBQXAATpowU0DboLbH0lx/u9j/OUpJZMSRgxRlvQKcVeZNtHnrCkFttkwjy2FGU2thSFWZXrays8LaKFxJeTmp0yBrx9VYsq+aX4yN8mvbxd6cpYRwxyyZeGsXxiuuTvD9CMTHL13Dtcp4OWDqhdjNEofasqvkdU2H3Cwvm9dYkYaEeloyB41T9YGhSfxOJiEyyP/THHR9Wlu/ptBBUYOtSzL+byzWJiwq8c5nyuy39hcYDLLQSJLNcKSF1nl9OBKa4CY+JWyWG2KAqrgL1U2bu/j0q/mOfaADD+5PsGChwRfhQ2GKs+9Dv/9I8NVO2c4Z0qC8bvmwZbwiuG8vDo8de2c+SYVPsuhhkgrnqcNwtp4m8NLb6S4+KYEv1kk5ErQ1SnkSso7PcJuWwpnHuFx9D45iJXwllWc5gh3QGqAMd9gdY1HATkvViIdN5TzQkl9FWmY+eU4gU/g9fjstmUP134rzt1PZrjwmgSL/m6Jx5WRw4T7n4XPfDfGkXvHOftzJXbeJgs5D6+o1QpfBj/F8/1yAKM1jRVOQauqH88LMY12ZemSFJffmGLWAsN/lhi6OiHmCu90+2wzWjjtuDLTxuVIpvN4WaAsVbNY9xE8i7qOlsk48b5SPAbOSi2JM9jH/+OjQbCXy496fFmP7jhqmLND5zDPSEnVt8FAw3qT4BjB+oIt+Wy5cZHPjyuxzcaGf75qePFNyKSEjrTw6IvCnPvivLs4yce2EIYM9xBP8X0TWoQq+XPtbH4E4NKInyIRtV9pOBWOunHaQW2C39w5hK/MTHHtvQYnFnQd7+5RMnHla4d7XHVqlnEf78MplfEKQQIr2nZGon9D8Z0kRjXtPPHP9kV//Fvya6O2f/n5p5+Ge+8dnE1Y5eHRx04cPfGEQwqn7b51bmIymYM8ZWvFNab5vT0/AF6cdiHbm+L/3ZZg5k0uL78ndHUGUM97y5TNRsDJh3p8ZXyejo4CNmeD3IKzYkMwWPh2IL+vFeGzVfRSm4D/FXXvpgCJcevDGS6cE+e+p4W2dFCE0r1McRyfY/a3nDmlxA5b5CHnUy4LbqVDimh0w/sDX1wM8bg8+ly6e95fE7O+/9u3z4/koHQtjY+H35+z0aStNi3M3nOHXBeFIhTxNWzU0WxKt28F11HIGN56N8Vlf0zxyz+5dPcqwzqhVIZlSy07be5z1hSfz4/LQ6yMzYUZMBnIhg78UVuNh42ikP0j5k0VlGrY+ASQdHno6RQ/vDbOLQ87OI7QmVZ6cuB5hoN3t5w1tcg+O2Wh5OGFVDUT8R4rAoAKnq/qGqDDkVffauPm++MLTp3ZNQ2e6zYGJq+F8fH915QpOHPmVIZabN91/QVLTx6zSfbbO2yad8h66vngOtKKwBsMY0oAaZen/p3kouvTXH+vUPItw9oCuDdXFA7cWTn7syUO2C0P5TJ+PiByyAA6f678o2pNAUe/YBmpcQN9H9wYkDG8/HqKGTek+M3tQrYEIzoDinlvHvbc3uHsqUUO2ysLlPByQWNs06RIREWxNhgrSFpi2WyKx15JLbzqpvZLfnvHywsF+PkJxE68qqZGb80LQOWaMwfn6KODCutPjB05/szJTN9/x+zEIZ15yNuy9aNmoY4da8MJ4ykgFuPPj6e44JoYdz4mJOLBFM2lfeCIMHkf5cypOXbaMg95P0AUm/L2dJUfWaXW4WswZ6FnL22GpT0Jrrg1w+XzHd7shmEd4PmWpctgq43gjCkeXz4oTzxZxM8GDSgqCaSmk0lR30ngEEvw1yeS3U++mpl20ow3F0Q072qhiK5uT0oeuRJ39xMpA1xw3EaTdt8uP3virrkutAgF8ZWKWWg8oVbBqgb208aZe3+GC2+I88jzSkebkIrD4mVBg8ZjD/T4+qQCm47OQ9bi+6aJx7xyXcwbytS1tpup9YNdcDJCuRjnN/ekuXRenKdfMwxpg7gL7y2zdLUpJ3yqzKmHFRnZVcD2WXwNTV/UZKv0Z7M9KxpzLbQ58sxLGf+JF5Pnf+577ix4s1sVmToVs7Lqfk0IQBOzMHrYrNNLpxwwNn/qDpsWhpErq/XFGolGILXMIs8PBjU5GUM+l+BXtye49OYk/35LGdYetG5fvMxjdBd87VDLiZ8p0N5RRHsttv9kLY+P32rWXxO0L7r5KvhqAwF14tz2txQXXOty/zOGdDpw8pb2usQdOGb/MmcclWe7zSsOXtBmRpqlOKxgLWoc9Uib2JKeFH9+Krnwh3PjMx58/K1FInDdUThTV+PGr5HsyZwpOMdcH5Tet7dv3zXr1HdmTxxbnLTB8DzkbNn3xDVOtPt+bb9wzwvz6B3C2++luGx+mivmGxb3WkYMcSiWLT19lo9v7XD2Zz2m7JMFp4TfG7RuNdKMNCrLGUPdkG4LzqkNwCs3aSHp8vfn01x4XYJ59wd9h4a0CcuylmLZcMh/wdlHF/nEjoGDVy4GAmlMtIy8+mesClj1TRIHSXLbI6nuh55LTTvv14G6f+RKYrufuGp2fq0JQOVvXHkC7olXBWbhjKNHTTj2oML0nTcrTEDy2Dw+4BjTmjjlW3BjCkmHp15M8eM5cebeZ/BVGN5p6Msr+RIcOBbOnFLioF1y4IWIolnRmBptUYoViKHvQcwBMg4vvZVi5vwkv1kUozdvGd4h5ApKT6/Prlsr5xztM3mfHJgSXi6IFkyL4t8wH+A7DoZUTJ55Ob144d8TM0+fGb8MXl/8fqj7tSUANVNkguM+xbng+PvO/fQexVPGbtPXRaGs1hMrdXyRaMbOKlhfcZOBo3jP40l+ckOShX+PkYz5tGdgSY8iqhy6l+UbU4rsul0Bih5eqbUgNJ8fEEz7FIJM3ZKlSX52S4rLFxjeWuIwfIhBLXT3CdtuaDn5sBLHHZgn3RY6eCGjqVnCMZw6qo6DR9qJvflumj89lFxw2hVd03p7n+s2Ate+T+p+bQtAv39www34Aat4+65LT31v9uF7lSZttmEW+nz1rOC4zaM7RQPGDIqbFjBx5j3Qxo+vjfHgc0pHmxKPKd3LoCMFXz7YcsZReTYaWYA+i+ebwGuvEwCJ9CDTcCKq0wZ4CX57d4ofznF49mWho8MQc5TuHsOITsNJh3icfFiOkV15tNfiWfpT2/U0RSFoVomob1I46qd5/OX07bMXpmZcdsNrtwNcuRrCunVeAKJm4aSrKCvw2XGjJ371iMJpu22VnZhKFaCgdWFjY8MlPxwr73QI+b4UV96S5JKbDa++IwzrUIw4LO4TtthAOeUIj+PG52hLFbHZgGdoTEjbCo+pT6BhYkkBJ8aixzP8aE6cu580pBOWdFzoXmZxHZi6j+XsY4qM2SoPOY9ymbB8vIWTFzCoAhQvFpNHn890z38gftn3rt7/Apjrr86w7oMiAE3MgvCrc0ZO2mHj4uz/MybfRbmIX8QXkeaT4CthkxfwCExaeOPtFJfenGT2IpclOcPwDqFctizNGnbZ3OfMI4ocs38JEyvg58ImiyZoHB2LK8QdHn42w4/nxljwkIs40Nkm9GaVUhkOHGs5e3KZcbtkwZYpF8KNN8udP6SuA6Qdeen1NHP/mljwjcuHrxYU78MgAE3RxD98Z/HJu2xZ+PaYLXMOfZ6WSwGa2MqZsxq0eEvEFTIuT72cZsbcNHP/LJStz9BMwEUoFC2f3FH41hc8Dvh40EKOMtDm8PpbgWc/+w7oK8HwDodiWenNGfbYDs6eWuTwvXJBujofsHEd0f5hVPX0AqshipcilsunefhfqYUzb4hfcuN9b602FO9DIwBN0cQdR40/67Pl6ft9LDdxSHseClr2Lf1mQTSamasOj7RWA6ZNPM69j2U4/3cudz6upFLQnoIlvQ6uazjqEz5nTc6zyVCfKxel+NktLq+9I3S1K57C0mVBU8nTj1K+8qkcyVQe26eorRAztGklSFj24DvxEMX7R7r7mVfbpn1lxmurHcX70AlAKzRxj+0Ks8fvnuvCL2CLYdgoATAjLTSCWsVJg/USXHNvih/NdXnqZUNne4x4HN5d6rNhh8+QNuW5Nxw624W4G2TqOtM+x03wOf3wIqM2zKHZgLJmTAsUIfy556OuC6Rdefbfaf/vL6XP//z3hsyC57rXVFj3YRCApmjiVWd4p4wbmz11m9EBmuhbrKGRhFI/+RtRnIyhpzfJL+5Ictn8BK+8BV0diq8+ZU9JJ4UlfQ4x1zBlf58zj8zxsU0D9nLZC6TNtJxbGjQ9c0yQtFm6LM39T6cW/vAPsRn3P/X+ongfagGIoolHXx+Yhe032r7rO19ePPvAXXKTRo7IhWgirnFq+8rXP1TZDxi2tAtvvZ3m4hvT/OJWYWleibuGcsly0K7Kt48tse/OBSiV8PIBiGNEmje+rdp93yTFQRIs/Hu6+5HnYtPO/eXbawTF+0gIQDM08Zv/vcmEYw/omz5ms/wEKEAB31aSTNpcTVeSOG4cSLo8/s8kl85L8Ma7hmkTy3xuXB7cIjYb1reYSLmWNGlZBL5xMKRd+ecrqcV3PZqa+dVL1yyK91ESgKZo4o9OuPfcQ/YqnrLTlvkuCiX1S1hjwiST1hUdSxPGjnHAc0KiSYA2Omb5LWs9RV0Hj4yJvbMkw52PJRac8f+GT3vzzTWP4n0UBaApmjjr9Pdmf+a/CpM2G5WDPqueBcepLSuoL7tXWy3iseHUkQqII03a8WnQ/9gnjYOX5sk3Urdfd096xvevXnso3kdWAJqiiQeNmvjVQ4un7b5VbmIyVYS8lq3i1tSP1GsF03owU01EIfhODEMiLo//K9W94IHUZd/51b5rHcX7qAtAE7MAV5+z0aRtRucCNLFUxC/hG8SJltLU9Otv0sGpwg/0rAYoXruRV97IMP+BZA0X79rJHyx1/2EVgCZh40Zdc77nnbzTZvlvb79F3qHX07IvuI5Kq9OukTIrq6gx6pGWWD6X5NGXMguvuil5yW/veH2dQvHWC8AK0MT9xo4a/42p5emfGJOb2NmZh7yWfZ+aJFNUGMIST9/ExcGNcf+Tme5n32yb9pUfr5so3noBGCCa+MMTNpq0x7b52Qd8PN+FDdFEEUeozjr2fdSNKbS58uyLKf+Rf6XO/8IP3j8u3vprDZkF7U//b9R1+Rkjz3v8l52e/iWmeht+eYH4pflYvZWS3mt02YKMzv/B8Ns+seOo8ZV07pwpg6+eWn+tg2hiBczZcYtR46/73+G3vXtjRvUuR3Uhqrcn9faLhr73k/+7yaTKe668ktiHWEN+JC+58gRilW++/aXRE1/8/dCFT/2qY9lP/2fkd2D0sIqdn7L+1H94r/POC6bPV1ygrbfeo2O9uv+Im4W7z6tOAV5/fcQuXb/x66/11/pr/bX++mhe/x9GYSvvQA70AgAAAABJRU5ErkJggg==";
const IsoMantta = ({ size = 40 }) => (
  <img src={LOGO_MANTTA} alt="Mantta" width={size} height={size} style={{ display: "block", flexShrink: 0 }} />
);


/* ================= CONFIGURACIÓN DE SUPABASE =================
   Proyecto propio de TPM FMO. Pega los DOS valores:
   · Project URL  (barra de direcciones del panel: https://xxxx.supabase.co)
   · anon public key  (Settings → API Keys)
   ============================================================= */
const SUPABASE_URL = "https://irhmmilukjhwdrakwmuj.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlyaG1taWx1a2pod2RyYWt3bXVqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODczMjYyODcsImV4cCI6MjEwMjkwMjI4N30.dYz1PSnI-_423dHizXd_JKPjDvj2nwbjMb1B7EtIEXw";

const supabase = SUPABASE_URL.startsWith("https://") && SUPABASE_ANON_KEY.startsWith("eyJ")
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

/* ---------- mapeo app (camelCase) ⇄ base de datos (snake_case) ---------- */
const numONulo = (v) => (v === "" || v == null ? null : +v);
const textoONulo = (v) => (v == null ? "" : String(v));
const aEquipoDB = (e, userId) => ({
  id: e.id, user_id: userId, nombre: e.nombre, tipo: e.tipo, gerencia: e.gerencia,
  ubicacion: e.ubicacion, marca_modelo: e.marcaModelo || "", serial: e.serial || "",
  refrigerante: e.refrigerante, anio: e.anio || "", capacidad: e.capacidad || "",
  criticidad: e.criticidad, intervalo_dias: +e.intervaloDias, ultimo_prev: e.ultimoPrev,
  temp_min: numONulo(e.tempMin), temp_max: numONulo(e.tempMax),
  estado: e.estado || "activo", fecha_retiro: e.fechaRetiro || null, reemplazo: e.reemplazo || null,
  area_id: e.areaId || null,
});
const deEquipoDB = (r) => ({
  id: r.id, nombre: r.nombre, tipo: r.tipo, gerencia: r.gerencia, ubicacion: r.ubicacion,
  marcaModelo: r.marca_modelo || "", serial: r.serial || "", refrigerante: r.refrigerante,
  anio: textoONulo(r.anio), capacidad: r.capacidad || "", criticidad: r.criticidad,
  intervaloDias: +r.intervalo_dias, ultimoPrev: r.ultimo_prev,
  tempMin: r.temp_min == null ? "" : String(r.temp_min),
  tempMax: r.temp_max == null ? "" : String(r.temp_max),
  estado: r.estado || "activo", fechaRetiro: r.fecha_retiro || "", reemplazo: r.reemplazo || "",
  areaId: r.area_id || null,
});
const aAtencionDB = (a, userId) => ({
  id: a.id, user_id: userId, equipo_id: a.equipoId, tipo: a.tipo, fecha: a.fecha,
  causa: a.causa || "", horas_fuera: +a.horasFuera || 0, kg_gas: +a.kgGas || 0, presion: +a.presion || 0,
  tecnico: a.tecnico || "", nota: a.nota || "", tareas: a.tareas || [], repuestos: a.repuestos || [],
});
const deAtencionDB = (r) => ({
  id: r.id, equipoId: r.equipo_id, tipo: r.tipo, fecha: r.fecha, causa: r.causa || "",
  horasFuera: +r.horas_fuera || 0, kgGas: +r.kg_gas || 0, presion: +r.presion || 0, tecnico: r.tecnico || "",
  nota: r.nota || "", tareas: Array.isArray(r.tareas) ? r.tareas : [], repuestos: Array.isArray(r.repuestos) ? r.repuestos : [],
});
const aLecturaDB = (l, userId) => ({
  id: l.id, user_id: userId, equipo_id: l.equipoId, fecha: l.fecha,
  valor: +l.valor, fuera: !!l.fuera, tecnico: l.tecnico || "",
});
const deLecturaDB = (r) => ({
  id: r.id, equipoId: r.equipo_id, fecha: r.fecha, valor: +r.valor, fuera: !!r.fuera, tecnico: r.tecnico || "",
});
const aJornadaDB = (j, userId) => ({
  id: j.id, user_id: userId, gerencia: j.gerencia, fecha_inicio: j.fechaInicio, fecha_fin: j.fechaFin || j.fechaInicio,
  equipos_atendidos: +j.equiposAtendidos || 0, tecnico: j.tecnico || "", nota: j.nota || "", desglose: j.desglose || [],
  area_id: j.areaId || null,
});
const deJornadaDB = (r) => ({
  id: r.id, gerencia: r.gerencia, fechaInicio: r.fecha_inicio, fechaFin: r.fecha_fin,
  equiposAtendidos: +r.equipos_atendidos || 0, tecnico: r.tecnico || "", nota: r.nota || "",
  desglose: r.desglose || [], areaId: r.area_id || null,
});
/* aires montados (instalaciones nuevas, inventario VISCO) */
const aAireDB = (a, userId) => ({
  id: a.id, user_id: userId, n: a.n == null || a.n === "" ? null : +a.n, lugar: a.lugar, marca: a.marca || "",
  tipo: a.tipo || "Split", capacidad: a.capacidad || "", fecha_montaje: a.fechaMontaje || null,
  serial: a.serial || "", codigo_visco: a.codigoVisco || "", nota: a.nota || "",
  area_id: a.areaId || null,
});
const deAireDB = (r) => ({
  id: r.id, n: r.n == null ? null : +r.n, lugar: r.lugar, marca: r.marca || "", tipo: r.tipo || "Split",
  capacidad: r.capacidad || "", fechaMontaje: r.fecha_montaje || "", serial: r.serial || "",
  codigoVisco: r.codigo_visco || "", nota: r.nota || "", areaId: r.area_id || null,
});
/* observaciones / pendientes por equipo */
const aObservacionDB = (o, userId) => ({
  id: o.id, user_id: userId, equipo_id: o.equipoId, texto: o.texto, estado: o.estado || "pendiente",
  autor: o.autor || "", origen: o.origen || "manual", resuelto: o.resuelto || null,
});
const deObservacionDB = (r) => ({
  id: r.id, equipoId: r.equipo_id, texto: r.texto, estado: r.estado || "pendiente",
  autor: r.autor || "", origen: r.origen || "manual", creado: r.creado || "", resuelto: r.resuelto || "",
}); /* CVG | Ferrominera Orinoco, lockup oficial en blanco */

/* órdenes de trabajo */
const aOrdenDB = (o, userId) => ({
  id: o.id, user_id: userId, equipo_id: o.equipoId, descripcion: o.descripcion || "", tipo: o.tipo || "correctivo",
  prioridad: o.prioridad || "media", estado: o.estado || "abierta", turno: o.turno || "", supervisor: o.supervisor || "",
  tecnico: o.tecnico || "", fecha_creada: o.fechaCreada || null, fecha_vence: o.fechaVence || null, nota: o.nota || "",
  area_id: o.areaId || null,
});
const deOrdenDB = (r) => ({
  id: r.id, equipoId: r.equipo_id, descripcion: r.descripcion || "", tipo: r.tipo || "correctivo",
  prioridad: r.prioridad || "media", estado: r.estado || "abierta", turno: r.turno || "", supervisor: r.supervisor || "",
  tecnico: r.tecnico || "", fechaCreada: r.fecha_creada || "", fechaVence: r.fecha_vence || "", nota: r.nota || "", areaId: r.area_id || null,
});

/* áreas de trabajo (multi-área) */
const deAreaDB = (r) => ({
  id: r.id, nombre: r.nombre, termino: r.termino || "Equipo", mide: r.mide || "", unidad: r.unidad || "",
  objMin: r.obj_min == null ? "" : String(r.obj_min), objMax: r.obj_max == null ? "" : String(r.obj_max),
  usaRefrigerante: !!r.usa_refrigerante, usaInstalados: !!r.usa_instalados, usaInventario: !!r.usa_inventario,
  usaConsumible: !!r.usa_consumible, consumibleNombre: r.consumible_nombre || "", consumibleUnidad: r.consumible_unidad || "",
  tipos: Array.isArray(r.tipos) ? r.tipos : [], tareas: Array.isArray(r.tareas) ? r.tareas : [], causas: Array.isArray(r.causas) ? r.causas : [],
  orden: r.orden || 0,
  _colsCostos: Object.prototype.hasOwnProperty.call(r, "usa_costos"), /* la BD ya tiene las columnas de costos */
  usaCostos: !!r.usa_costos, tarifaHora: r.tarifa_hora == null ? "" : String(r.tarifa_hora), limiteDia: r.limite_dia == null ? null : +r.limite_dia,
});
/* costos de mantenimiento (tabla aparte: solo admin y jefe) */
const numCosto = (v) => (v === "" || v == null || isNaN(+v) ? 0 : Math.max(0, +v));
const deCostoDB = (r) => ({ repuestos: +r.repuestos || 0, servicio: +r.servicio || 0, horasHombre: +r.horas_hombre || 0, manoObra: +r.mano_obra || 0 });
const aCostoDB = (id, c) => ({ id, repuestos: numCosto(c.repuestos), servicio: numCosto(c.servicio), horas_hombre: numCosto(c.horasHombre), mano_obra: numCosto(c.manoObra) });
const totalCosto = (c) => (c ? numCosto(c.repuestos) + numCosto(c.servicio) + numCosto(c.manoObra) : 0);
const fmtUSD = (n) => "$ " + (Math.round((+n || 0) * 100) / 100).toLocaleString("es-VE", { minimumFractionDigits: (+n || 0) % 1 ? 2 : 0, maximumFractionDigits: 2 });
/* ---- fotos de evidencia (imágenes en Cloudinary; en Supabase solo el enlace) ---- */
const MAX_FOTOS = 4;
const deFotoDB = (r) => ({ id: r.id, atencionId: r.atencion_id || null, jornadaId: r.jornada_id || null, equipoId: r.equipo_id || null, url: r.url, publicId: r.public_id, momento: r.momento === "antes" ? "antes" : "despues", autor: r.autor || null, creado: r.creado || "" });
const fotoTam = (url, w, h) => (url && url.indexOf("/upload/") > 0 ? url.replace("/upload/", h ? `/upload/c_fill,w_${w},h_${h},q_auto,f_auto/` : `/upload/c_limit,w_${w},q_auto,f_auto/`) : url);
const comprimirFoto = (file, max = 1280, calidad = 0.72) => new Promise((resolve, reject) => {
  const src = URL.createObjectURL(file); const img = new Image();
  img.onload = () => {
    const k = Math.min(1, max / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k));
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, w, h); cx.drawImage(img, 0, 0, w, h);
    URL.revokeObjectURL(src); resolve({ dataUrl: cv.toDataURL("image/jpeg", calidad), ancho: w, alto: h });
  };
  img.onerror = () => { URL.revokeObjectURL(src); reject(new Error("No se pudo leer la imagen")); };
  img.src = src;
});
const dataUrlABlob = (d) => { const [h, b] = String(d).split(","); const bin = atob(b || ""); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], { type: ((h || "").match(/:(.*?);/) || [])[1] || "image/jpeg" }); };
const fmtFechaCorta = (s) => (s ? String(s).slice(0, 10).split("-").reverse().join("/") : "");

/* visor de fotos a pantalla completa (antes / después) */
function VisorFotos({ lista, inicio = 0, titulo = "", onCerrar, puedeBorrar, onBorrar }) {
  const [i, setI] = useState(Math.min(inicio, Math.max(0, lista.length - 1)));
  const [comparar, setComparar] = useState(false);
  const f = lista[i];
  const antes = lista.filter((x) => x.momento === "antes"), despues = lista.filter((x) => x.momento !== "antes");
  const puedeComparar = antes.length > 0 && despues.length > 0;
  const mover = (d) => setI((k) => (k + d + lista.length) % lista.length);
  useEffect(() => {
    const k = (e) => { if (e.key === "Escape") onCerrar(); else if (e.key === "ArrowRight") mover(1); else if (e.key === "ArrowLeft") mover(-1); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [lista.length]);
  if (!f) return null;
  const src = (x, w) => (x.pendiente ? x.url : fotoTam(x.url, w));
  const chip = (x) => <span style={{ fontFamily: mono, fontSize: 11, padding: "2px 7px", borderRadius: 3, background: x.momento === "antes" ? T.danger : T.ok, color: "#fff" }}>{x.momento === "antes" ? "antes" : "después"}</span>;
  return (
    <div role="dialog" aria-label="Fotos de evidencia" onClick={onCerrar} style={{ position: "fixed", inset: 0, zIndex: 96, background: "rgba(8,8,6,0.97)", display: "flex", flexDirection: "column", padding: 12 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ display: "flex", alignItems: "center", gap: 8, color: "#eee", flexWrap: "wrap" }}>
        <span style={{ fontFamily: mono, fontSize: 13 }}>{titulo}</span>
        {!comparar && chip(f)}
        {!comparar && f.creado && <span style={{ fontFamily: mono, fontSize: 12, color: "#aaa" }}>{fmtFechaCorta(f.creado)}</span>}
        {!comparar && f.pendiente && <span style={{ fontFamily: mono, fontSize: 11, color: T.orange }}>pendiente de subir</span>}
        <span style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
          {puedeComparar && <button style={btnGhost("#ddd")} onClick={() => setComparar((v) => !v)}>{comparar ? "Una por una" : "Comparar"}</button>}
          {!comparar && puedeBorrar && puedeBorrar(f) && <button style={btnGhost("#F09595")} onClick={() => onBorrar(f)}>Eliminar</button>}
          <button style={btnGhost("#ddd")} aria-label="Cerrar" onClick={onCerrar}>✕</button>
        </span>
      </div>
      <div onClick={(e) => e.stopPropagation()} style={{ flex: 1, minHeight: 0, display: "flex", alignItems: "center", justifyContent: "center", marginTop: 10 }}>
        {comparar ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 10, width: "100%", maxHeight: "100%", overflow: "auto" }}>
            {[antes[0], despues[despues.length - 1]].map((x) => (
              <div key={x.id} style={{ position: "relative" }}>
                <img src={src(x, 1200)} alt={`Foto ${x.momento}`} style={{ width: "100%", maxHeight: "75vh", objectFit: "contain", display: "block", borderRadius: 6, background: "#111" }} />
                <span style={{ position: "absolute", left: 8, top: 8 }}>{chip(x)}</span>
              </div>
            ))}
          </div>
        ) : (
          <img src={src(f, 1600)} alt={`Foto ${f.momento}`} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", borderRadius: 6 }} />
        )}
      </div>
      {!comparar && lista.length > 1 && (
        <div onClick={(e) => e.stopPropagation()} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
          <button style={btnGhost("#ddd")} aria-label="Anterior" onClick={() => mover(-1)}>‹</button>
          {lista.map((x, k) => (
            <button key={x.id} onClick={() => setI(k)} aria-label={`Foto ${k + 1}`} style={{ width: 46, height: 46, padding: 0, border: `2px solid ${k === i ? T.orange : "transparent"}`, borderRadius: 5, overflow: "hidden", background: "#222", cursor: "pointer" }}>
              <img src={x.pendiente ? x.url : fotoTam(x.url, 92, 92)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            </button>
          ))}
          <button style={btnGhost("#ddd")} aria-label="Siguiente" onClick={() => mover(1)}>›</button>
        </div>
      )}
    </div>
  );
}
/* miniaturas de un registro (historial) */
function MiniFotos({ lista, onVer }) {
  if (!lista || !lista.length) return null;
  return (
    <div style={{ display: "flex", gap: 5, marginTop: 6, flexWrap: "wrap", alignItems: "center" }}>
      {lista.map((x, k) => (
        <button key={x.id} onClick={() => onVer(k)} aria-label={`Ver foto ${k + 1} (${x.momento})`} style={{ position: "relative", width: 46, height: 46, padding: 0, border: `1.5px solid ${x.momento === "antes" ? T.danger : T.ok}`, borderRadius: 5, overflow: "hidden", cursor: "pointer", background: T.bg, opacity: x.pendiente ? 0.7 : 1 }}>
          <img src={x.pendiente ? x.url : fotoTam(x.url, 92, 92)} alt="" loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        </button>
      ))}
      <span style={{ fontFamily: mono, fontSize: 11, color: T.orange }}>{lista.length} foto{lista.length === 1 ? "" : "s"}{lista.some((x) => x.pendiente) ? " · subiendo" : ""}</span>
    </div>
  );
}
const limpiarLista = (v) => (Array.isArray(v) ? v : String(v || "").split("\n")).map((s) => String(s).trim()).filter(Boolean);
const aAreaDB = (a, orgId) => ({
  id: a.id, org_id: orgId || undefined, nombre: a.nombre, termino: a.termino || "Equipo",
  mide: a.mide || null, unidad: a.unidad || null,
  obj_min: a.objMin === "" || a.objMin == null ? null : +a.objMin,
  obj_max: a.objMax === "" || a.objMax == null ? null : +a.objMax,
  usa_refrigerante: !!a.usaRefrigerante, usa_instalados: !!a.usaInstalados, usa_inventario: !!a.usaInventario,
  usa_consumible: !!a.usaConsumible, consumible_nombre: a.consumibleNombre || null, consumible_unidad: a.consumibleUnidad || null,
  tipos: limpiarLista(a.tipos).length ? limpiarLista(a.tipos) : null,
  tareas: limpiarLista(a.tareas).length ? limpiarLista(a.tareas) : null,
  causas: limpiarLista(a.causas).length ? limpiarLista(a.causas) : null,
  orden: +a.orden || 0,
  ...(a._colsCostos ? { usa_costos: !!a.usaCostos, tarifa_hora: a.tarifaHora === "" || a.tarifaHora == null ? null : +a.tarifaHora, limite_dia: a.limiteDia == null || a.limiteDia === "" ? null : +a.limiteDia } : {}),
});
const unidadConsumo = (area) => (!area || area.usaRefrigerante) ? "kg de gas" : (area.consumibleUnidad ? area.consumibleUnidad + " de " + (area.consumibleNombre || "consumible") : (area.consumibleNombre || "consumible"));

/* inventario de recursos (stock) */
const deRecursoDB = (r) => ({ id: r.id, areaId: r.area_id || null, nombre: r.nombre, cantidad: +r.cantidad || 0, minimo: +r.minimo || 0, unidad: r.unidad || "", creado: r.creado });
const aRecursoDB = (x, orgId) => ({ id: x.id, org_id: orgId || undefined, area_id: x.areaId || null, nombre: x.nombre, cantidad: +x.cantidad || 0, minimo: +x.minimo || 0, unidad: x.unidad || null });

const TIPOS_EQUIPO = ["Split", "A/A ventana", "Central / compacto", "Aire de precisión", "Cava / cuarto frío", "Chiller", "Nevera / congelador", "Bebedero", "Otro"];
const CRITICIDAD = ["A", "B", "C"];
const REFRIGERANTES = ["R-22", "R-410A", "R-32", "R-134a", "R-404A", "R-407C", "Otro", "No determinado"];
const CAUSAS_FALLA = ["Fuga de refrigerante", "Falla de compresor", "Falla eléctrica / contactor", "Serpentín sucio / obstrucción", "Ventilador / motor", "Termostato / control", "Drenaje / condensado", "Otra"];
const REV_HALLAZGOS = ["Encontrado apagado", "Desconfigurado", "Breaker abierto", "Termostato alterado", "Sin novedad", "Otra"];

/* ---------- checklist de preventivo según tipo de equipo ---------- */
const REPUESTOS_COMUNES = ["Capacitor / arranque", "Contactor", "Compresor", "Gas refrigerante", "Ventilador / motor", "Termostato / control", "Breaker / protección", "Tarjeta electrónica", "Filtro", "Tubería / conexión"];
const CHECKLISTS = {
  "Split": ["Limpiar filtros de aire", "Limpiar serpentín evaporador", "Limpiar serpentín condensador", "Verificar carga de refrigerante y presiones", "Revisar conexiones eléctricas y contactor", "Medir amperaje del compresor", "Limpiar y verificar drenaje de condensado", "Verificar temperatura de suministro", "Ajuste de termostato", "Revisar anclajes, ruido y vibración"],
  "A/A ventana": ["Limpiar filtro de aire", "Limpiar serpentines evaporador y condensador", "Verificar carga de refrigerante", "Revisar conexiones eléctricas y capacitor", "Verificar y ajustar termostato y selector", "Limpiar bandeja y drenaje de condensado", "Revisar sello y montaje en la ventana", "Verificar ruido y vibración"],
  "Central / compacto": ["Limpiar filtros de aire", "Limpiar serpentines evaporador y condensador", "Verificar carga de refrigerante y presiones", "Revisar correas y poleas del ventilador", "Revisar conexiones eléctricas, contactores y relés", "Medir voltaje y amperaje de motores", "Limpiar drenaje de condensado", "Verificar temperaturas de suministro y retorno", "Ajuste de termostato", "Revisar ruido y vibración"],
  "Aire de precisión": ["Limpiar/reemplazar filtros", "Limpiar serpentines", "Verificar carga de refrigerante y presiones", "Verificar control de temperatura y humedad", "Ajuste de termostato / setpoint", "Probar alarmas y controles de seguridad", "Revisar conexiones eléctricas", "Verificar resistencias y humidificador", "Registrar temperaturas de operación"],
  "Cava / cuarto frío": ["Limpiar serpentín condensador", "Verificar escarcha y sistema de deshielo", "Revisar empacaduras y cierre de puertas", "Verificar temperatura interna vs. objetivo", "Verificar carga de refrigerante y presiones", "Revisar conexiones eléctricas y controles", "Limpiar drenaje", "Revisar ventiladores del evaporador"],
  "Chiller": ["Registrar temperaturas y presiones de operación", "Inspeccionar fugas de refrigerante", "Limpiar serpentines / intercambiadores", "Verificar nivel y calidad de aceite del compresor", "Revisar conexiones eléctricas, arrancadores y contactores", "Probar controles de operación y seguridad (presostatos, alarmas)", "Revisar bombas y caudal de agua", "Verificar ruido, vibración y alineación"],
  "Nevera / congelador": ["Limpiar serpentín condensador", "Revisar empacaduras de puertas", "Verificar temperatura interna", "Verificar sistema de deshielo", "Revisar conexiones eléctricas", "Limpiar drenaje"],
  "Bebedero": ["Limpiar condensador", "Verificar temperatura del agua", "Sanitizar y revisar filtros de agua", "Revisar conexiones eléctricas", "Verificar fugas de agua y de gas"],
  "Otro": ["Inspección general del equipo", "Limpieza de componentes", "Verificar carga de refrigerante", "Revisar conexiones eléctricas", "Probar operación y controles"],
};

const uid = () => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "id-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10));
const hoy = () => new Date().toISOString().slice(0, 10);
const fmt = (n, d = 1) => (Number.isFinite(n) ? n.toLocaleString("es-VE", { maximumFractionDigits: d, minimumFractionDigits: 0 }) : "—");
const pct = (n) => (Number.isFinite(n) ? (n * 100).toFixed(1) + " %" : "—");
const diasEntre = (a, b) => Math.max(0, Math.round((new Date(b) - new Date(a)) / 86400000));
const gerenciaDe = (e) => (e.gerencia && e.gerencia.trim() ? e.gerencia.trim() : "Sin área asignada");

/* normaliza la capacidad para agrupar: "5 TN" = "5 TON" = "5 toneladas"; BTU con mismo formato */
const conPuntos = (n) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const normCap = (raw) => {
  const c = (raw == null ? "" : raw).toString().trim();
  if (!c) return "Sin especificar";
  const up = c.toUpperCase().replace(/\s+/g, " ");
  const m = up.match(/[\d.,]+/);
  const num = m ? m[0].replace(/[.,]/g, "") : "";
  if (/TON|TN|TONELAD/.test(up)) return num ? `${parseInt(num, 10)} TON` : "TON";
  if (/BTU/.test(up)) return num ? `${conPuntos(parseInt(num, 10))} BTU` : "BTU";
  return up;
};
/* reagrupa un desglose por capacidad ya guardado, uniendo equivalentes */
const mergeCap = (arr) => {
  const m = {};
  (arr || []).forEach((c) => { const k = normCap(c.capacidad); m[k] = (m[k] || 0) + (c.n || 0); });
  return Object.entries(m).map(([capacidad, n]) => ({ capacidad, n })).sort((a, b) => b.n - a.n);
};

/* ---- etiquetas QR por equipo (generalizado para cualquier área) ---- */
const QR_CDN = "https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js";
const cargarQR = () => new Promise((resolve, reject) => {
  if (window.qrcode) return resolve(window.qrcode);
  const sc = document.createElement("script");
  sc.src = QR_CDN;
  sc.onload = () => resolve(window.qrcode);
  sc.onerror = () => reject(new Error("No se pudo cargar el generador de QR (revisa tu conexión)."));
  document.body.appendChild(sc);
});
const urlEquipo = (id) => `${window.location.origin}${window.location.pathname}#eq=${id}`;
const escHTML = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const qrSVG = (qrcode, texto) => {
  const q = qrcode(0, "M"); q.addData(texto); q.make();
  const n = q.getModuleCount(); let d = "";
  for (let r = 0; r < n; r++) { let c = 0; while (c < n) { if (q.isDark(r, c)) { const s0 = c; while (c < n && q.isDark(r, c)) c++; d += `M${s0} ${r}h${c - s0}v1h-${c - s0}z`; } else c++; } }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${d}" fill="#0D1015"/></svg>`;
};
async function imprimirEtiquetasQR(lista, nombreArea, tam) {
  if (!lista.length) { alert("No hay equipos para imprimir."); return; }
  const qrcode = await cargarQR();
  const host = window.location.host;
  const area = escHTML(nombreArea || "Mantenimiento");
  const chica = tam === "pequena";
  const tarjetas = lista.map((e) => {
    const l1 = [e.tipo, chica ? "" : e.capacidad, e.criticidad ? `Crit. ${e.criticidad}` : ""].filter(Boolean).join(" · ");
    const l2 = (chica ? [e.gerencia] : [e.gerencia, e.ubicacion]).filter((x) => x && String(x).trim()).join(" · ");
    return `<div class="et"><div class="hd"><b>MANTTA</b><span>${area}</span></div>
<div class="qr">${qrSVG(qrcode, urlEquipo(e.id))}</div>
<div class="cod">${escHTML(e.nombre)}</div>
${l1 ? `<div class="l1">${escHTML(l1)}</div>` : ""}${l2 ? `<div class="l2">${escHTML(l2)}</div>` : ""}
${chica ? "" : `<div class="fb">Si no escanea, entra a ${escHTML(host)}<br>y busca el código ${escHTML(e.nombre)}</div>`}
<div class="ft">${chica ? "Escanea para registrar" : "Escanea para registrar mantenimiento"}</div></div>`;
  }).join("");
  const W = chica ? 45 : 90, H = chica ? 66 : 128, QW = chica ? 30 : 60;
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Etiquetas QR · ${area}</title><style>
@page{size:A4;margin:10mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:Arial,Helvetica,sans-serif;color:#0D1015}
.grid{display:flex;flex-wrap:wrap;gap:${chica ? 3 : 4}mm}
.et{width:${W}mm;height:${H}mm;border:0.4mm solid #0D1015;border-radius:${chica ? 2 : 3}mm;overflow:hidden;display:flex;flex-direction:column;align-items:center;break-inside:avoid;page-break-inside:avoid;background:#fff}
.hd{width:100%;background:#0D1015;color:#fff;display:flex;justify-content:space-between;align-items:center;padding:${chica ? "1.2mm 2mm" : "2.2mm 3.5mm"};font-size:${chica ? 7 : 10}pt}
.hd b{color:#FFB800}.hd span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:65%}
.qr{width:${QW}mm;height:${QW}mm;margin-top:${chica ? 2 : 4}mm}.qr svg{width:100%;height:100%;display:block}
.cod{font-weight:700;font-size:${chica ? 11 : 19}pt;margin-top:${chica ? 1.5 : 3}mm;text-align:center;padding:0 2mm;word-break:break-word}
.l1,.l2{font-size:${chica ? 6.5 : 9.5}pt;color:#444;text-align:center;padding:0 2mm;margin-top:0.8mm;line-height:1.2}
.fb{font-size:7pt;color:#888;text-align:center;margin-top:auto;padding:0 3mm 2mm;line-height:1.3}
.ft{width:100%;background:#FFB800;color:#0D1015;font-weight:700;text-align:center;font-size:${chica ? 6.5 : 9}pt;padding:${chica ? "1.3mm" : "2.4mm"};margin-top:${chica ? "auto" : "0"}}
</style></head><body><div class="grid">${tarjetas}</div></body></html>`;
  const ifr = document.createElement("iframe");
  ifr.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
  document.body.appendChild(ifr);
  const doc = ifr.contentWindow.document; doc.open(); doc.write(html); doc.close();
  setTimeout(() => { try { ifr.contentWindow.focus(); ifr.contentWindow.print(); } catch (e) {} setTimeout(() => { try { document.body.removeChild(ifr); } catch (e) {} }, 1500); }, 500);
}

function estadoEquipo(e) {
  const dias = diasEntre(e.ultimoPrev, hoy());
  const uso = e.intervaloDias > 0 ? dias / e.intervaloDias : 0;
  if (uso >= 0.9) return { nivel: "danger", color: T.danger, etiqueta: "URGENTE", uso, dias };
  if (uso >= 0.75) return { nivel: "warn", color: T.warn, etiqueta: "PRÓXIMO", uso, dias };
  return { nivel: "ok", color: T.ok, etiqueta: "OK", uso, dias };
}

/* lectura de temperatura vs. rango objetivo del equipo */
function evaluarLectura(eq, valor) {
  const min = eq.tempMin === "" || eq.tempMin == null ? null : +eq.tempMin;
  const max = eq.tempMax === "" || eq.tempMax == null ? null : +eq.tempMax;
  if (min == null && max == null) return { estado: "sin rango", fuera: false };
  const fuera = (min != null && valor < min) || (max != null && valor > max);
  return { estado: fuera ? "FUERA DE RANGO" : "en rango", fuera };
}

function indicadoresEquipo(eq, atenciones, lecturas) {
  const VENTANA = 90;
  const desde = new Date(Date.now() - VENTANA * 86400000).toISOString().slice(0, 10);
  const fallas = atenciones.filter((a) => a.equipoId === eq.id && a.tipo === "correctiva");
  const fallas90 = fallas.filter((a) => a.fecha >= desde);
  const horasFuera90 = fallas90.reduce((s, a) => s + (+a.horasFuera || 0), 0);
  const disp90 = 1 - horasFuera90 / (VENTANA * 24);
  const mtfs = fallas.length ? fallas.reduce((s, a) => s + (+a.horasFuera || 0), 0) / fallas.length : null;
  const gasTotal = atenciones.filter((a) => a.equipoId === eq.id).reduce((s, a) => s + (+a.kgGas || 0), 0);
  const lecturasEq = lecturas.filter((l) => l.equipoId === eq.id);
  const ultLectura = lecturasEq.length ? lecturasEq[0] : null;
  return { totalFallas: fallas.length, fallas90: fallas90.length, horasFuera90, disp90, mtfs, gasTotal, ultLectura };
}

function colorDisp(d) {
  if (!Number.isFinite(d)) return T.inkSoft;
  if (d >= 0.97) return T.ok;
  if (d >= 0.9) return T.warn;
  return T.danger;
}

/* ---------- componentes base ---------- */
const Franja = ({ color }) => (
  <div aria-hidden="true" style={{ width: 10, alignSelf: "stretch", borderRadius: "6px 0 0 6px", flexShrink: 0, background: `repeating-linear-gradient(135deg, ${color}, ${color} 8px, ${T.ink} 8px, ${T.ink} 16px)` }} />
);

function Ayuda({ texto }) {
  const [abierta, setAbierta] = useState(false);
  const ultimo = useRef("mouse");
  return (
    <span style={{ position: "relative", display: "inline-block" }}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setAbierta(true); }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") setAbierta(false); }}>
      <button
        onPointerDown={(e) => { ultimo.current = e.pointerType; }}
        onClick={(e) => { e.stopPropagation(); if (ultimo.current !== "mouse") setAbierta((v) => !v); }}
        aria-label="Ayuda"
        style={{ width: 18, height: 18, borderRadius: 9, border: `1.5px solid ${T.steel}`, background: abierta ? T.steel : "transparent", color: abierta ? "#fff" : T.steel, fontSize: 11, fontWeight: 700, lineHeight: "15px", cursor: "pointer", marginLeft: 5, padding: 0, verticalAlign: "middle", fontFamily: body }}>
        i
      </button>
      {abierta && (
        <span onClick={() => setAbierta(false)} style={{ position: "absolute", zIndex: 40, top: 22, left: -90, width: 240, background: "var(--c-overlay,#141414)", color: "#fff", padding: "10px 12px", borderRadius: 8, fontSize: 12, fontWeight: 400, lineHeight: 1.45, fontFamily: body, textTransform: "none", letterSpacing: "normal", boxShadow: "0 4px 14px rgba(0,0,0,0.3)", borderLeft: `4px solid ${T.orange}`, cursor: "pointer", display: "block", textAlign: "left" }}>
          {texto}
        </span>
      )}
    </span>
  );
}

const Field = ({ label, ayuda, children, ancho }) => (
  <label style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 4, flex: 1, minWidth: ancho || 130 }}>
    <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: T.inkSoft }}>
      {label}{ayuda && <Ayuda texto={ayuda} />}
    </span>
    {children}
  </label>
);

const inputStyle = { padding: "9px 10px", border: `1.5px solid ${T.line}`, borderRadius: 6, fontFamily: mono, fontSize: 14, color: T.ink, background: "var(--c-inpbg,#FAFBFC)", outline: "none", width: "100%", boxSizing: "border-box" };
const btn = (bg, small) => ({ padding: small ? "6px 12px" : "10px 18px", background: bg, color: bg === T.orange || bg === T.warn ? "#141414" : "#fff", border: "none", borderRadius: 6, fontFamily: display, fontWeight: 600, fontSize: small ? 14 : 17, letterSpacing: "0.04em", textTransform: "uppercase", cursor: "pointer" });
const btnGhost = (color) => ({ padding: "6px 12px", background: "transparent", color, border: `1.5px solid ${color}`, borderRadius: 6, fontFamily: display, fontWeight: 600, fontSize: 14, letterSpacing: "0.04em", textTransform: "uppercase", cursor: "pointer" });
const h2Style = { fontFamily: display, fontSize: 22, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", margin: "0 0 10px", borderBottom: `3px solid ${T.orange}`, display: "inline-block", paddingBottom: 2 };

/* Requisitos de contraseña (deben coincidir con la política de Supabase) */
const REQS_CLAVE = [
  { k: "largo", t: "Mínimo 6 caracteres", test: (p) => p.length >= 6 },
  { k: "min", t: "Una minúscula", test: (p) => /[a-z]/.test(p) },
  { k: "may", t: "Una mayúscula", test: (p) => /[A-Z]/.test(p) },
  { k: "num", t: "Un número", test: (p) => /[0-9]/.test(p) },
  { k: "sim", t: "Un símbolo", test: (p) => /[^A-Za-z0-9]/.test(p) },
];
const claveValida = (p) => REQS_CLAVE.every((r) => r.test(p || ""));
const MSG_CLAVE = "La contraseña debe tener mínimo 6 caracteres e incluir minúscula, mayúscula, número y símbolo.";
function RequisitosClave({ clave = "" }) {
  const score = clave ? REQS_CLAVE.filter((r) => r.test(clave)).length : 0;
  const sColor = score >= 5 ? T.ok : score >= 4 ? "#7FB800" : score >= 2 ? T.warn : T.danger;
  return (
    <div style={{ margin: "8px 0 2px" }}>
      <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
        {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ flex: 1, height: 5, borderRadius: 3, background: i < score ? sColor : T.soft2 }} />)}
      </div>
      <div style={{ display: "flex", gap: "5px 16px", flexWrap: "wrap" }}>
        {REQS_CLAVE.map((r) => { const ok = r.test(clave); return (
          <span key={r.k} style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, color: ok ? T.ok : T.inkSoft }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={ok ? T.ok : T.steel} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
            {r.t}
          </span>
        ); })}
      </div>
    </div>
  );
}
const Dato = ({ etiqueta, valor, color }) => (
  <div>
    <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.06em", color: T.inkSoft, fontFamily: body }}>{etiqueta}</div>
    <div style={{ fontWeight: 600, color: color || T.ink }}>{valor}</div>
  </div>
);
const CritBadge = ({ c }) => (
  <span style={{ fontFamily: mono, fontSize: 11, fontWeight: 700, padding: "1px 7px", borderRadius: 4, background: c === "A" ? "rgba(193,39,45,0.12)" : c === "B" ? "rgba(217,164,4,0.15)" : "rgba(84,104,122,0.12)", color: c === "A" ? T.danger : c === "B" ? "#9A7503" : T.inkSoft, border: `1px solid ${c === "A" ? T.danger : c === "B" ? T.warn : T.line}` }}>
    CRIT. {c}
  </span>
);

/* ============================================================ */

/* ---------- datos de ejemplo para la demostración ---------- */
function datosDeEjemplo() {
  const d = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
  const eq = (o) => ({ id: uid(), marcaModelo: "", capacidad: "", anio: "", tempMin: "", tempMax: "", refrigerante: "", ...o });
  const equipos = [
    eq({ nombre: "Equipo 01", tipo: "Equipo", gerencia: "Área A", ubicacion: "Zona 1", criticidad: "A", intervaloDias: 60, ultimoPrev: d(58), anio: "2019" }),
    eq({ nombre: "Equipo 02", tipo: "Equipo", gerencia: "Área A", ubicacion: "Zona 2", criticidad: "A", intervaloDias: 45, ultimoPrev: d(20), anio: "2020" }),
    eq({ nombre: "Equipo 03", tipo: "Equipo", gerencia: "Área B", ubicacion: "Zona 3", criticidad: "A", intervaloDias: 30, ultimoPrev: d(40), anio: "2017" }),
    eq({ nombre: "Equipo 04", tipo: "Equipo", gerencia: "Área B", ubicacion: "Zona 4", criticidad: "B", intervaloDias: 90, ultimoPrev: d(100), anio: "2015" }),
    eq({ nombre: "Equipo 05", tipo: "Equipo", gerencia: "Taller", ubicacion: "Zona 5", criticidad: "C", intervaloDias: 120, ultimoPrev: d(82), anio: "2021" }),
  ];
  const id = (n) => equipos.find((e) => e.nombre === n).id;
  const tareasDemo = ["Inspección general", "Limpieza", "Revisión de componentes", "Lubricación y ajustes", "Prueba de funcionamiento"];
  const atenciones = [
    { id: uid(), equipoId: id("Equipo 01"), tipo: "preventiva", fecha: d(58), causa: "", horasFuera: 0, kgGas: 2, presion: 0, tecnico: "J. Pérez", nota: "Preventivo completo", tareas: tareasDemo },
    { id: uid(), equipoId: id("Equipo 03"), tipo: "preventiva", fecha: d(40), causa: "", horasFuera: 0, kgGas: 1.5, presion: 0, tecnico: "M. Rodríguez", nota: "", tareas: tareasDemo.slice(0, 4) },
    { id: uid(), equipoId: id("Equipo 02"), tipo: "correctiva", fecha: d(12), causa: "Falla eléctrica", horasFuera: 6, kgGas: 0, presion: 0, tecnico: "L. García", nota: "Se reemplazó un componente", tareas: [] },
    { id: uid(), equipoId: id("Equipo 04"), tipo: "correctiva", fecha: d(28), causa: "Desgaste mecánico", horasFuera: 10, kgGas: 0, presion: 0, tecnico: "J. Pérez", nota: "Reparación y ajuste", tareas: [] },
    { id: uid(), equipoId: id("Equipo 02"), tipo: "correctiva", fecha: d(60), causa: "Falla eléctrica", horasFuera: 4, kgGas: 0, presion: 0, tecnico: "L. García", nota: "", tareas: [] },
  ];
  const lecturas = [
    { id: uid(), equipoId: id("Equipo 01"), fecha: d(2), valor: 68, fuera: false, tecnico: "J. Pérez" },
    { id: uid(), equipoId: id("Equipo 03"), fecha: d(3), valor: 110, fuera: false, tecnico: "M. Rodríguez" },
    { id: uid(), equipoId: id("Equipo 05"), fecha: d(5), valor: 54, fuera: false, tecnico: "J. Pérez" },
  ];
  const jornadas = [
    { id: uid(), gerencia: "Área A", fechaInicio: d(3), fechaFin: d(3), equiposAtendidos: 2, tecnico: "J. Pérez", nota: "Rondas de inspección", desglose: [] },
    { id: uid(), gerencia: "Área B", fechaInicio: d(7), fechaFin: d(7), equiposAtendidos: 3, tecnico: "M. Rodríguez", nota: "", desglose: [] },
  ];
  const ordenes = [
    { id: uid(), equipoId: id("Equipo 04"), descripcion: "Revisar anomalía reportada", tipo: "correctivo", prioridad: "alta", estado: "abierta", tecnico: "L. García", fechaCreada: d(2), fechaVence: d(1), nota: "" },
    { id: uid(), equipoId: id("Equipo 01"), descripcion: "Preventivo programado del mes", tipo: "preventivo", prioridad: "media", estado: "abierta", tecnico: "J. Pérez", fechaCreada: d(1), fechaVence: d(-6), nota: "" },
  ];
  const recursos = [
    { id: uid(), nombre: "Lubricante", cantidad: 40, minimo: 15, unidad: "litros" },
    { id: uid(), nombre: "Filtros", cantidad: 8, minimo: 10, unidad: "uds" },
    { id: uid(), nombre: "Repuestos generales", cantidad: 0, minimo: 6, unidad: "uds" },
  ];
  return { equipos, atenciones, lecturas, jornadas, ordenes, recursos };
}

/* Inventario real: Programa de Mantenimiento 2026 (FERRO-5479), taller de Refrigeración. */
const INVENTARIO_FMO = [[1,"DESARROLLO ENDOGENO","OFIC.PLANIFICACIÓN Y CONTROL , 5 TR (1)","Otro","5 TR","8732406159207612400211",null,90,"2026-07-15","B"],[2,"DESARROLLO ENDOGENO","SALA DE FORMACIÓN SPLIT 5 TR","Split","5 TR","159216201061000146",null,90,"2026-07-15","B"],[3,"CENTRO CIVICO","OFIC. JTPSV SPLIT. 5 TR (3)","Split","5 TR","E5342439132X",null,90,"2026-07-15","B"],[4,"CENTRO CIVICO","OFIC. SECCIÓN RECREACIÓN SPLIT. 5TR (4)","Split","5 TR","501416088060900069",null,90,"2026-07-15","B"],[null,"CENTRO CIVICO","ATENCION AL CIUDADANO EQUIPO DE VENTANA KEYSTONE 18000 BTU","A/A ventana","18000 BTU",null,null,90,"2026-07-15","B"],[5,"CENTRO CIVICO","SALA ADMINISTRATIVO SPLIT. 36000 BTU (6)","Split","36000 BTU","158610088060900198",null,90,"2026-08-15","B"],[6,"CENTRO CIVICO","DPTO. RECREACIÓN/CULTURA SPLIT 36000 BTU (7)","Split","36000 BTU","158610088060900166",null,90,"2026-08-15","B"],[7,"CENTRO CIVICO","GCIA. CONTROL PROPIEDAD SPLIT 18000 BTU","Split","18000 BTU",null,null,90,"2026-08-15","B"],[8,"ESCUELA DIEGO DE ORDAZ I","AULA 4. SECTOR 4. SPLIT 5 TR. (9)","Split","5 TR","5804K05926",null,90,"2026-07-15","B"],[null,"ESCUELA DIEGO DE ORDAZ I","SALON B EDUCACION INICIAL SPLITS HIUNDAY 5 TON","Split","5 TR",null,null,90,"2026-07-15","B"],[9,"ESCUELA DIEGO DE ORDAZ I","AULA 5. SECTOR 4. SPLIT 5 TR. (10)","Split","5 TR","5804K07704",null,90,"2026-07-15","B"],[10,"ESCUELA DIEGO DE ORDAZ I","AULA 6. SECTOR 4. SPLIT 5 TR. (11)","Split","5 TR","5804K07701",null,90,"2026-07-15","B"],[11,"ESCUELA DIEGO DE ORDAZ I","AULA 7. SECTOR 4. SPLIT 5 TR. (12)","Split","5 TR","5804K05927",null,90,"2026-08-15","B"],[12,"ESCUELA DIEGO DE ORDAZ I","AULA 8. SECTOR 4. SPLIT 5 TR. (13)","Split","5 TR","5804K05922",null,90,"2026-08-15","B"],[13,"ESCUELA DIEGO DE ORDAZ I","AULA 12. SECTOR 2. SPLIT 5 TR. (14)","Split","5 TR","10L38851H",null,90,"2026-08-15","B"],[14,"ESCUELA DIEGO DE ORDAZ I","AULA 12. SECTOR 2. SPLIT 5 TR. (15)","Split","5 TR","0027",null,90,"2026-06-15","B"],[15,"ESCUELA DIEGO DE ORDAZ I","AULA 13. SECTOR 2. SPLIT 5 TR. (16)","Split","5 TR","1603K19833",null,90,"2026-06-15","B"],[16,"ESCUELA DIEGO DE ORDAZ I","AULA 14. SECTOR 2.SPLIT 5 TR. (17)","Split","5 TR","1603K23575",null,90,"2026-06-15","B"],[17,"ESCUELA DIEGO DE ORDAZ I","AULA 15. SECTOR 2. SPLIT 5 TR. (18)","Split","5 TR","5804K07703",null,90,"2026-06-15","B"],[18,"ESCUELA DIEGO DE ORDAZ I","BIBLIOTECA SPLIT 5 TR. (19)","Split","5 TR","5804H36061",null,90,"2026-07-15","B"],[19,"ESCUELA DIEGO DE ORDAZ I","BIBLIOTECA SPLIT 5 TR. (20)","Split","5 TR","5804J33605",null,90,"2026-07-15","B"],[20,"ESCUELA DIEGO DE ORDAZ I","DIRECCION SPLIT 12000 BTU (21)","Split","12000 BTU",null,null,90,"2026-07-15","B"],[21,"ESCUELA DIEGO DE ORDAZ I","DIRECCION SPLIT 18000 BTU (22)","Split","18000 BTU",null,null,90,"2026-07-15","B"],[22,"ESCUELA DIEGO DE ORDAZ I","DIRECCION A/A VENTANA 36000 BTU (23)","A/A ventana","36000 BTU",null,null,90,"2026-08-15","B"],[23,"ESCUELA DIEGO DE ORDAZ I","SALA DE MANUALIDADES SPLIT DE 5 TR FMO 4162089 (24)","Split","5 TR",null,"4162089",90,"2026-08-15","B"],[24,"ESCUELA DIEGO DE ORDAZ I","OFIC. DE DEPORTE SPLIT 18000 BTU (25)","Split","18000 BTU","340F203440222100830378",null,90,"2026-08-15","B"],[25,"ESCUELA DIEGO DE ORDAZ I","DEFENSORIA ESTUDIANTIL SPLIT 12000 BTU (26)","Split","12000 BTU",null,null,90,"2026-08-15","B"],[26,"ESCUELA DIEGO DE ORDAZ I","SALA DE INFORMATICA. SPLIT 5 TR. FMO/4162551 (27)","Split","5 TR",null,null,90,"2026-07-15","B"],[27,"ESCUELA DIEGO DE ORDAZ I","AULA Nº 3. SPLIT. 5 TR. (28)","Split","5 TR","WUJM016604",null,90,"2026-07-15","B"],[28,"ESCUELA DIEGO DE ORDAZ I","AULA Nº 2. SPLIT. 5 TR. FMO/416-2389 (29)","Split","5 TR",null,null,90,"2026-07-15","B"],[29,"ESCUELA DIEGO DE ORDAZ I","AULA Nº 1. SPLIT. 5 TR. (30)","Split","5 TR","WAKM001140",null,90,"2026-07-15","B"],[30,"ESCUELA DIEGO DE ORDAZ I","PREESCOLAR. SPLIT. 3 TR (31)","Split","3 TR",null,null,90,"2026-08-15","B"],[31,"ESCUELA DIEGO DE ORDAZ I","AULA Nº 10. SPLIT. 5 TR. FMO/4162466 (32)","Split","5 TR",null,null,90,"2026-08-15","B"],[32,"ESCUELA DIEGO DE ORDAZ I","AULA Nº 11. SPLIT. 5 TR. FMO/4162464 (33)","Split","5 TR",null,null,90,"2026-08-15","B"],[33,"ESCUELA DIEGO DE ORDAZ I","AULA Nº 15. SPLIT. 5 TR. (34)","Split","5 TR","20021501-8612",null,90,"2026-06-15","B"],[34,"ESCUELA DIEGO DE ORDAZ I","AULA Nº 15. SPLIT. 5 TR. (35)","Split","5 TR","2002200233429",null,90,"2026-06-15","B"],[35,"ESCUELA DIEGO DE ORDAZ I","AULA Nº 16. SPLIT.12 BTU. (36)","Split","","22002200254060029",null,90,"2026-06-15","B"],[36,"ESCUELA DIEGO DE ORDAZ I","AULA Nº 16. SPLIT. 5 TR. (37)","Split","5 TR","0029",null,90,"2026-07-15","B"],[37,"ESCUELA DIEGO DE ORDAZ I","AULA Nº 17. SPLIT. 5 TR. (38)","Split","5 TR","0030",null,90,"2026-07-15","B"],[38,"ESCUELA DIEGO DE ORDAZ I","AULA Nº 17. SPLIT. 5 TR. (39)","Split","5 TR","0031",null,90,"2026-07-15","B"],[39,"ESCUELA DIEGO DE ORDAZ I","OFIC. COORDINACION GENERALES SPLIT 24000BTU (40)","Split","24000 BTU",null,null,90,"2026-07-15","B"],[40,"ESCUELA DIEGO DE ORDAZ I","OFIC. COORDINACION GENERALES SPLIT 24000BTU (41)","Split","24000 BTU",null,null,90,"2026-07-15","B"],[41,"ESCUELA DIEGO DE ORDAZ I","OFIC. COORDINACION GENERALES VENTANA 12000 BTU (42)","A/A ventana","12000 BTU",null,null,90,"2026-07-15","B"],[42,"ESCUELA DIEGO DE ORDAZ I","COORDINACIÓN SPLIT. 5 TR. (43)","Split","5 TR","JR107588547",null,90,"2026-07-15","B"],[43,"ESCUELA DIEGO DE ORDAZ I","OFIC. ADMON DE ESCUELAS. SPLIT. 5 TR. FMO/4162511 (44)","Split","5 TR",null,null,90,"2026-07-15","B"],[44,"ESCUELA DIEGO DE ORDAZ I","SERVICIOS EDUCATIVOS SPLIT. 18000 BTU. FMO/4162525 (45)","Split","18000 BTU",null,null,90,"2026-07-15","B"],[45,"ESTADIO","PROTECCION VIAL SPLITS 18000 BTU","Split","18000 BTU",null,null,90,"2026-08-15","B"],[46,"ESTADIO","PROTECCION VIAL SPLITS 18000 BTU","Split","18000 BTU",null,null,90,"2026-08-15","B"],[47,"ESTADIO","JEFATURA DE DEPORTES SPLITS 5 TON (1)","Split","5 TR","340F129690222200150031",null,90,"2026-08-15","B"],[48,"ESTADIO","DEFENSORIA ESTUDIANTIL A/A VENTANA 18000BTU FMO/1203791(144)","A/A ventana","18000 BTU",null,null,90,"2026-08-15","B"],[49,"ESTADIO","SALA DE PRENSA SPLITS 5 TON","Split","5 TR","340F1296902222201500001",null,90,"2026-08-15","B"],[50,"ESTADIO","PACO DE NARRADOR ESTADIO SPLITS 18000 BTU","Split","18000 BTU",null,null,90,"2026-08-15","B"],[51,"ESTADIO","SALA VIP SPLITS 18000 BTU","Split","18000 BTU",null,null,90,"2026-08-15","B"],[52,"ESTADIO","EQUIPO DE SALA ARTES MARCIALES 5 TON","Otro","5 TR",null,null,90,"2026-08-15","B"],[53,"ESTADIO","RECEPCION SALA VIP SPLITS 18000 BTU","Split","18000 BTU",null,null,90,"2026-08-15","B"],[54,"ESCUELA PALUA","DIRECCION EQUIPO SPLITS DE 5 TON","Split","5 TR","540J15226013317170160654",null,120,"2026-05-15","B"],[55,"ESCUELA PALUA","DEPOSITO AL LADO DE DIRECCION EQUIPO DE VENTANA 24000 BTU","A/A ventana","24000 BTU",null,null,120,"2026-05-15","B"],[56,"ESCUELA PALUA","AULA Nº 1. SPLIT. 5 TR. FMO/1203580 (52)","Split","5 TR",null,null,90,"2026-07-15","B"],[57,"ESCUELA PALUA","AULA Nº 1. SPLIT. 5 TR. (53)","Split","5 TR","WCKMO16186",null,90,"2026-07-15","B"],[58,"ESCUELA PALUA","AULA Nº 2. SPLIT. 5 TR. HIUNDAY","Split","5 TR",null,null,120,"2026-05-15","B"],[59,"ESCUELA PALUA","AULA Nº 3. SPLIT. 5 TR HIUNDAY","Split","5 TR",null,null,120,"2026-05-15","B"],[60,"ESCUELA PALUA","AULA Nº4. SPLIT. 5 TR. FMO HIUNDAY","Split","5 TR",null,null,120,"2026-05-15","B"],[61,"ESCUELA PALUA","AULA Nº5. SPLIT. 5 TR. FMO HIUNDAY","Split","5 TR",null,null,120,"2026-05-15","B"],[62,"ESCUELA PALUA","AULA Nº 6. SPLIT. 5 TR. HIUNDAY","Split","5 TR",null,null,120,"2026-05-15","B"],[63,"ESCUELA PALUA","AULA Nº 7 PREESCOLOR SPLIT. 5 TR. FMO/ 1203518 (59)","Split","5 TR",null,null,90,"2026-08-15","B"],[64,"ESCUELA PALUA","AULA Nº 7 A/A VENTANA 36000BTU (60)","A/A ventana","36000 BTU",null,null,90,"2026-08-15","B"],[65,"ESCUELA PALUA","AULA Nº 8. SPLIT. 5 TR.HIUNDAY","Split","5 TR",null,null,120,"2026-06-15","B"],[66,"ESCUELA PALUA","AULA Nº 9. SPLIT. 5 TR. HIUNDAY","Split","5 TR",null,null,120,"2026-06-15","B"],[67,"ESCUELA PALUA","AULA Nº 10. SPLIT. 5 TR. HIUNDAY","Split","5 TR",null,null,120,"2026-06-15","B"],[68,"ESCUELA PALUA","AULA Nº 11. SPLIT. 5 TR HIUNDAY","Split","5 TR",null,null,120,"2026-06-15","B"],[69,"ESCUELA PALUA","AULA Nº 12. SPLIT. 5 TR. HIUNDAY","Split","5 TR",null,null,120,"2026-06-15","B"],[70,"ESCUELA PALUA","AULA Nº 13. SPLIT. 5 TR. HIUNDAY","Split","5 TR",null,null,120,"2026-06-15","B"],[71,"ESCUELA PALUA","AULA Nº 14. SPLIT. 5 TR. HIUNDAY","Split","5 TR",null,null,120,"2026-06-15","B"],[72,"ESCUELA PALUA","AULA Nº 15. SPLIT. 5 TR. HIUNDAY","Split","5 TR",null,null,120,"2026-06-15","B"],[73,"ESCUELA PALUA","AULA Nº 16. SPLIT. 5 TR. FMO HIUNDAY","Split","5 TR",null,null,120,"2026-06-15","B"],[74,"ESCUELA PALUA","AULA Nº 17. SPLIT. 5 TR. FMO HIUNDAY","Split","5 TR",null,null,120,"2026-06-15","B"],[75,"ESCUELA PALUA","BIBLIOTECA Nº 19. SPLIT 5 TON HIUNDAY","Split","5 TR",null,null,120,"2026-06-15","B"],[76,"ESCUELA PALUA","AULA Nº 20. SPLITS DE 5 TON HIUNDAY","Split","5 TR",null,null,120,"2026-06-15","B"],[77,"ESCUELA PALUA","AULA Nº 21. SPLITS DE 5 TON HIUNDAY","Split","5 TR",null,null,120,"2026-06-15","B"],[78,"ESCUELA PALUA","AULA Nº 22. SPLITS DE 5 TON HIUNDAY","Split","5 TR",null,null,120,"2026-06-15","B"],[79,"ESCUELA PALUA","AULA Nº 23.SPLITS DE 5 TON HIUNDAY","Split","5 TR",null,null,120,"2026-06-15","B"],[80,"ESCUELA PALUA","AULA Nº 24. SPLITS DE 5 TON HIUNDAY","Split","5 TR",null,null,120,"2026-06-15","B"],[81,"ESCUELA PALUA","AULA Nº 1. SPLIT HIUNDAY DE 24000BTU ANEXO","Split","24000 BTU",null,null,120,"2026-06-15","B"],[82,"ESCUELA PALUA","AULA Nº 2. SPLIT HIUNDAY DE 24000BTU ANEXO","Split","24000 BTU",null,null,120,"2026-06-15","B"],[83,"ESCUELA PALUA","AULA Nº 3. SPLIT HIUNDAY DE 24000BTU ANEXO","Split","24000 BTU",null,null,120,"2026-06-15","B"],[84,"ESCUELA PALUA","AULA Nº 4. SPLIT HIUNDAY DE 24000BTU ANEXO","Split","24000 BTU",null,null,120,"2026-06-15","B"],[85,"ESCUELA PALUA","AULA Nº 5 SPLIT HIUNDAY DE 24000BTU ANEXO","Split","24000 BTU",null,null,120,"2026-06-15","B"],[86,"ESCUELA PALUA","AULA Nº 6. SPLIT HIUNDAY DE 24000BTU ANEXO","Split","24000 BTU",null,null,120,"2026-06-15","B"],[87,"ESCUELA PALUA","AULA Nº 7 SPLIT HIUNDAY DE 24000BTU ANEXO","Split","24000 BTU",null,null,120,"2026-06-15","B"],[88,"ESCUELA PALUA","AULA Nº 8 SPLIT HIUNDAY DE 24000BTU ANEXO","Split","24000 BTU",null,null,120,"2026-06-15","B"],[89,"ESCUELA PALUA","AULA Nº 9 SPLIT HIUNDAY DE 24000BTU ANEXO","Split","24000 BTU",null,null,120,"2026-06-15","B"],[90,"ESCUELA PALUA","AULA Nº 10 SPLIT HIUNDAY DE 24000BTU ANEXO","Split","24000 BTU",null,null,120,"2026-06-15","B"],[91,"ESCUELA PALUA","AULA INTEGRALT HIUNDAY DE 24000BTU ANEXO","Otro","24000 BTU",null,null,120,"2026-06-15","B"],[92,"ESCUELA PALUA","COORDINACION ANEXO. SPLIT HIUNDAY DE 18000BTU ANEXO","Split","18000 BTU",null,null,120,"2026-06-15","B"],[93,"CLINICA PALÚA","CONSULTORIO DE PEDIATRIA #2, SPLIT 18000BTU (99)","Split","18000 BTU",null,null,90,"2026-06-15","A"],[94,"CLINICA PALÚA","OBSERVACION DE NIÑOS, SPLIT 18000BTU (101)","Split","18000 BTU",null,null,90,"2026-06-15","A"],[95,"CLINICA PALÚA","LABORATORIO SPLIT 18000 BTU (102)","Split","18000 BTU",null,null,90,"2026-06-15","A"],[96,"CLINICA PALÚA","SALA DE EMERGENCIA SPLIT 24000 BTU. (103)","Split","24000 BTU",null,null,90,"2026-06-15","A"],[97,"CLINICA PALÚA","CONSULTORIO RESIDENTE, SPLIT 18000BTU (104)","Split","18000 BTU",null,null,90,"2026-06-15","A"],[98,"CLINICA PALÚA","CONSULTORIO GINECOLOGIA, SPLIT 12000BTU (105)","Split","12000 BTU",null,null,90,"2026-06-15","A"],[99,"CLINICA PALÚA","MEDICINA INTERNA, SPLIT 12000BTU (106)","Split","12000 BTU",null,null,90,"2026-06-15","A"],[100,"CLINICA PALÚA","CONSULTORIO DE ODODNTOLOGIA, SPLIT 18000BTU(107)","Split","18000 BTU",null,null,90,"2026-06-15","A"],[101,"CLINICA PALÚA","DIRECCION DEL DISPENSARIO, SPLIT 18000BTU (108)","Split","18000 BTU",null,null,90,"2026-06-15","A"],[102,"CLINICA PALÚA","MEDICINA FAMILIAR SPLIT 18000BTU. (109)","Split","18000 BTU",null,null,90,"2026-06-15","A"],[103,"CLINICA PALÚA","SALA DE USOS MULTIPLES, 5TON CARRIER (110)","Otro","5 TR",null,null,90,"2026-06-15","A"],[104,"CLINICA PALÚA","OBSERVACION DE HOMBRES, SPLIT 24000BTU (111)","Split","24000 BTU",null,null,90,"2026-06-15","A"],[105,"CLINICA PALÚA","OBSERVACION DE MUJERES, SPLIT 24000BTU (112)","Split","24000 BTU",null,null,90,"2026-06-15","A"],[106,"CLINICA PALÚA","CASETA DE PALUA VIGILANCIA, SPLITS HIUNDAY 18000 BTU","Split","18000 BTU",null,null,90,"2026-06-15","A"],[107,"ADMINISTRATIVO II","GESTIÓN BANCARIA A/A 5 TR. (114)","Otro","5 TR","360SE20778",null,120,"2026-05-15","B"],[108,"ADMINISTRATIVO II","AIRE CENTRAL CHILLER. A/A 110 TR. (117)","Central / compacto","110 TR","3006Q81057",null,120,"2026-05-15","B"],[109,"ADMINISTRATIVO II","UMA ADMINISTRATIVO II (1) 30 TR (118)","Otro","30 TR","WOH6817707",null,120,"2026-05-15","B"],[110,"ADMINISTRATIVO II","UMA ADMINISTRATIVO II (2) 50 TR. (119)","Otro","50 TR",null,null,120,"2026-05-15","B"],[111,"ADMINISTRATIVO II","CONSULTORIA JURIDICA OFICINA GERENTE SONEVIEW SPLITS DE 24000 BTU","Split","24000 BTU",null,null,120,"2026-05-15","B"],[112,"ADMINISTRATIVO II","ASUNTOS LEGALES CONDESA FAN COIL DE 5 TON","Otro","5 TR",null,null,120,"2026-05-15","B"],[113,"ADMINISTRATIVO II","SERVICIOS LEGALES CONDESA FAN COIL DE 5 TON","Otro","5 TR",null,null,120,"2026-05-15","B"],[114,"ADMINISTRATIVO II","JEFATURA DE INSTITUCIONALES DAMASCO FAN COIL DE 5 TON","Otro","5 TR",null,null,120,"2026-05-15","B"],[115,"ADMINISTRATIVO II","GERENCIA DE INSTITUCIONALES GCHV FAN COIL DE 3 TON","Otro","3 TR",null,null,120,"2026-05-15","B"],[116,"ADMINISTRATIVO II","LABORALES PLANTA BAJA DAMASCO FAN COIL DE 5 TON","Otro","5 TR",null,null,120,"2026-05-15","B"],[117,"ADMINISTRATIVO II","SERVICIOS AL PERSONAL CONDESA FAN COIL DE 5 TON","Otro","5 TR",null,null,120,"2026-05-15","B"],[118,"ADMINISTRATIVO II","NOMINA SPLITS 5 TON (1)","Split","5 TR",null,null,120,"2026-05-15","B"],[119,"ADMINISTRATIVO II","NOMINA SPLITS HIUNDAY 5 TON (2)","Split","5 TR",null,null,120,"2026-05-15","B"],[120,"ADMINISTRATIVO II","JAFATURA DE COMUNICACIÓN SOCIAL HIUNDAY SPLITS DE 5 TON","Split","5 TR",null,null,120,"2026-05-15","B"],[121,"ADMINISTRATIVO II","CONSULTORIA JURIDICA SPLIT DE 5 TR. (124)","Split","5 TR",null,null,120,"2026-05-15","B"],[122,"MARIO LEZAMA ESQUIVEL","DEPOSITO MATERIAL A/A VENTANA 36000BTU. FMO/4162488 (125)","A/A ventana","36000 BTU",null,null,120,"2026-08-15","B"],[123,"MARIO LEZAMA ESQUIVEL","BIBLIOTECA SPLIT. 5 TR FMO/4162566 (126)","Split","5 TR",null,null,120,"2026-08-15","B"],[124,"MARIO LEZAMA ESQUIVEL","AULA Nº 1. NORVAIR SPLIT 5 TON","Split","5 TR",null,null,120,"2026-08-15","B"],[125,"MARIO LEZAMA ESQUIVEL","AULA Nº 2. NORVAIR SPLIT 5 TON","Split","5 TR",null,null,120,"2026-08-15","B"],[126,"MARIO LEZAMA ESQUIVEL","AULA Nº 3. NORVAIR SPLIT 5 TON","Split","5 TR",null,null,120,"2026-08-15","B"],[127,"MARIO LEZAMA ESQUIVEL","AULA Nº 4. NORVAIR SPLIT 5 TON","Split","5 TR",null,null,120,"2026-08-15","B"],[128,"MARIO LEZAMA ESQUIVEL","AULA Nº 7 (BIOLOGIA) SPLIT 5 TR. FMO/4162391 (128)","Split","5 TR",null,null,120,"2026-08-15","B"],[129,"MARIO LEZAMA ESQUIVEL","AULA Nº 6 (CIENCIAS) A/A VENTANA3 TONELADAS (129)","A/A ventana","3 TR","900647022184",null,120,"2026-08-15","B"],[130,"MARIO LEZAMA ESQUIVEL","AULA Nº 8. SPLIT 5 TR. (149)","Split","5 TR",null,null,120,"2026-08-15","B"],[131,"MARIO LEZAMA ESQUIVEL","AULA Nº 8 5 TR. (131)","Otro","5 TR",null,null,120,"2026-08-15","B"],[132,"MARIO LEZAMA ESQUIVEL","AULA Nº 9 SPLIT 5 TR. FMO/4162548 (132)","Split","5 TR",null,null,120,"2026-07-15","B"],[133,"MARIO LEZAMA ESQUIVEL","AULA Nº 11 SPLIT 5 TR. FMO/4162571 (133)","Split","5 TR",null,null,120,"2026-07-15","B"],[134,"MARIO LEZAMA ESQUIVEL","AULA Nº 14 SPLIT HIUNDAY DE 5TON","Split","5 TR",null,null,120,"2026-05-15","B"],[135,"MARIO LEZAMA ESQUIVEL","AULA Nº 15 SPLIT HIUNDAY DE 5TON","Split","5 TR",null,null,120,"2026-05-15","B"],[136,"MARIO LEZAMA ESQUIVEL","AULA Nº 16 SPLIT HIUNDAY DE 5TON","Split","5 TR",null,null,120,"2026-05-15","B"],[137,"MARIO LEZAMA ESQUIVEL","AULA Nº 17 SPLIT HIUNDAY DE 5TON","Split","5 TR",null,null,120,"2026-05-15","B"],[138,"MARIO LEZAMA ESQUIVEL","AULA Nº 18 SPLIT HIUNDAY DE 5TON","Split","5 TR",null,null,120,"2026-05-15","B"],[139,"MARIO LEZAMA ESQUIVEL","AULA Nº 23 SPLIT HIUNDAY DE 5TON","Split","5 TR",null,null,120,"2026-05-15","B"],[140,"MARIO LEZAMA ESQUIVEL","AULA Nº 24 SPLIT HIUNDAY DE 5TON","Split","5 TR",null,null,120,"2026-05-15","B"],[141,"MARIO LEZAMA ESQUIVEL","AULA Nº25 A/A COMPACTO 5 TR FMO/416995 (137)","Central / compacto","5 TR",null,null,120,"2026-06-15","B"],[142,"MARIO LEZAMA ESQUIVEL","OFIC. EVALUACIÓN SPLIT. 36000 BTU FMO/1205021(138)","Split","36000 BTU",null,null,120,"2026-06-15","B"],[143,"MARIO LEZAMA ESQUIVEL","AULA Nº 19 SPLIT. 5 TR FMO/1203748 (141)","Split","5 TR",null,null,120,"2026-06-15","B"],[144,"MARIO LEZAMA ESQUIVEL","DIRECCIÓN SPLIT. 5 TR. FMO/1203921(142)","Split","5 TR",null,null,120,"2026-06-15","B"],[145,"MARIO LEZAMA ESQUIVEL","OFIC. DIRECTORA A/A VENTANA. 24000BTU FMO/4162376 (143)","A/A ventana","24000 BTU",null,null,120,"2026-06-15","B"],[146,"MARIO LEZAMA ESQUIVEL","DEFENSORIA ESTUDIANTIL A/A VENTANA 18000BTU FMO/1203791(144)","A/A ventana","18000 BTU",null,null,120,"2026-06-15","B"],[147,"ADMINISTRATIVO III","CULTURA (SALA ALTERNA) SPLIT 5 TR (145)","Split","5 TR","C101258221110A18130083",null,120,"2026-07-15","B"],[148,"ADMINISTRATIVO III","DPTO. PROYECTO. 5 TR. (147)","Otro","5 TR","159216201061000052",null,120,"2026-07-15","B"],[149,"ADMINISTRATIVO III","OFIC. SOCIAL COMUNITARIA SPLIT. 5 TR. (148)","Split","5 TR","159216201061000067",null,120,"2026-07-15","B"],[150,"ADMINISTRATIVO III","PLANIFICACION SPLIT. 5 TR (149)","Split","5 TR","159216202061000022",null,120,"2026-07-15","B"],[151,"ADMINISTRATIVO III","BIENES INMUEBLES SPLIT 3 TON. (151)","Split","3 TR","158610088060900172",null,120,"2026-08-15","B"],[152,"ADMINISTRATIVO III","OFIC. ATENCION AL PUBLICO SPLIT. 24000BTU (153)","Split","24000 BTU","900345044537",null,120,"2026-08-15","B"],[154,"GERENCIA DE CALIDAD","GERENCIA DE CALIDAD HIUNDAY DE 3 TON PASILLO","Otro","3 TR",null,null,90,"2026-07-15","B"],[155,"GERENCIA DE CALIDAD","OFICINA DE GERENTE SPLIT SIRAGON DE 24000 BTU","Split","24000 BTU",null,null,90,"2026-07-15","B"],[156,"GERENCIA DE CALIDAD","GERECNIA DE CALIDAD OFICINAS HIUNDAY DE 3 TON","Otro","3 TR",null,null,90,"2026-07-15","B"],[157,"GERENCIA DE CALIDAD","CUARTO DE BALANZA A/A VENTANA 18000 BTU FMO/4162604 (163)","A/A ventana","18000 BTU",null,null,90,"2026-07-15","B"],[158,"HOSPITAL AMERICO BABO","ODONTOLOGIA I SPLIT 18000 BTU Y ODONTOLOGÍA II SPLIT 24000BTU FMO/1204126 (165)","Split","18000 BTU",null,null,90,"2026-07-15","A"],[159,"HOSPITAL AMERICO BABO","CONSULTORIO 5. 1 SPLIT DE 12000 BTU.-(166)","Split","12000 BTU",null,null,90,"2026-07-15","A"],[160,"HOSPITAL AMERICO BABO","CONSULTORIO 4. SPLIT DE 12000 BTU (167)","Split","12000 BTU",null,null,90,"2026-07-15","A"],[161,"HOSPITAL AMERICO BABO","AREA DE PARTO HUMANIZADO 4 SPLIT DE 24 BTU Y 1 SPLIT 12 BTU (168)","Split","",null,null,90,"2026-07-15","A"],[162,"HOSPITAL AMERICO BABO","CONSULTORIO URL I SPLIT DE 12000 BTU (206) (169)","Split","12000 BTU",null,null,90,"2026-08-15","A"],[163,"HOSPITAL AMERICO BABO","CONSULTORIO DE GINECOLOGIA SPLIT 24000BTU FMO/1203340 A/A VENTANA 24000BTU FMO/1203331 (170)","A/A ventana","24000 BTU",null,null,90,"2026-08-15","A"],[164,"HOSPITAL AMERICO BABO","SALA DE ESPERA GINECOLOGIA SPLIT D 24000 BTU FMO/1203537 (171)","Split","24000 BTU",null,null,90,"2026-08-15","A"],[165,"HOSPITAL AMERICO BABO","CONSULTORIO 9. ( MEDICINA INTERNA.) 1- SPLLIT DE 12000 BTU Y SPLIT DE 18000 BTU (172)","Split","12000 BTU",null,null,90,"2026-08-15","A"],[166,"HOSPITAL AMERICO BABO","RECEPCION HOSPITAL SPLIT 5 TN. FMO/1203827 (173)","Split","",null,null,90,"2026-08-15","A"],[167,"HOSPITAL AMERICO BABO","COCINA SPLIT 5 TN CARRYER (174)","Split","",null,null,90,"2026-08-15","A"],[168,"HOSPITAL AMERICO BABO","CENTRAL DE SUMINISTROS SPLIT DE 24000 BTU (176)","Split","24000 BTU",null,null,90,"2026-07-15","A"],[169,"HOSPITAL AMERICO BABO","COMEDOR SPLIT 5 TR (178)","Split","5 TR","C703038070709218800160",null,90,"2026-06-15","A"],[170,"HOSPITAL AMERICO BABO","CONSULTORIO 16 ( NECROLOGIA) 1- SPLIT DE 12000 BTU. (181)","Split","12000 BTU",null,null,90,"2026-06-15","A"],[171,"HOSPITAL AMERICO BABO","CONSULTORIO PEDIATRIA SPLIT 18000BTU (182)","Split","18000 BTU","400450824B510459",null,90,"2026-06-15","A"],[172,"HOSPITAL AMERICO BABO","AREA DE RETEN SPLIT 12000 BTU (183)","Split","12000 BTU",null,null,90,"2026-07-15","A"],[173,"HOSPITAL AMERICO BABO","OFICINA DEL JEFE DE ADMINISTRACION SPLIT DE 12000 BTU (184)","Split","12000 BTU",null,null,90,"2026-07-15","A"],[174,"HOSPITAL AMERICO BABO","CONSULTORIO DE VACUNACION 1 SPLIT 12000 BTU (185)","Split","12000 BTU",null,null,90,"2026-07-15","A"],[175,"HOSPITAL AMERICO BABO","FARMACIA SPLIT 5 TON. TIPO CARRIER (186)","Split","5 TR",null,null,90,"2026-07-15","A"],[176,"HOSPITAL AMERICO BABO","CONSULTORIO NEUFROLOGO SPLIT 18000 BTU (188)","Split","18000 BTU",null,null,90,"2026-07-15","A"],[177,"HOSPITAL AMERICO BABO","CONSULTORIO DEL GASTROENTEROLOGO SPLIT 18000 BTU (189)","Split","18000 BTU",null,null,90,"2026-07-15","A"],[178,"HOSPITAL AMERICO BABO","CONSULTORIO DERMATOLOGIA SPLIT 18000 BTU (190)","Split","18000 BTU",null,null,90,"2026-07-15","A"],[179,"HOSPITAL AMERICO BABO","CONSULTORIO UROLOGIA SPLIT 12000 BTU (191)","Split","12000 BTU",null,null,90,"2026-07-15","A"],[180,"HOSPITAL AMERICO BABO","CONSULTORIO DE MEDICINA GENERAL SPLIT 18000 BTU (192)","Split","18000 BTU",null,null,90,"2026-07-15","A"],[181,"HOSPITAL AMERICO BABO","CONSULTORIO DE CARDIOLOGIA SPLIT 12000 BTU (193)","Split","12000 BTU",null,null,90,"2026-07-15","A"],[182,"HOSPITAL AMERICO BABO","CONSULTORIO DE TRAUMATOLIGIA SPLIT 12000BTU (194)","Split","12000 BTU",null,null,90,"2026-07-15","A"],[183,"HOSPITAL AMERICO BABO","CONSULTORIO MEDICINA OOCUPACIONAL SPLIT 18000 BTU (196)","Split","18000 BTU",null,null,90,"2026-07-15","A"],[184,"HOSPITAL AMERICO BABO","ARCHIVO HISTORIAS MEDICAS SPLIT 24000 BTU (197)","Split","24000 BTU",null,null,90,"2026-07-15","A"],[185,"HOSPITAL AMERICO BABO","CONSULTORIO DE CIRUJIA SPLIT 12000 BTU (198)","Split","12000 BTU",null,null,90,"2026-07-15","A"],[186,"HOSPITAL AMERICO BABO","SALA DE PEDRIATIA SPLIT DE 24000 BTU (199)","Split","24000 BTU",null,null,90,"2026-07-15","A"],[187,"HOSPITAL AMERICO BABO","JEFE DE ENFERMERA 12000 BTU NUEVO (200)","Otro","12000 BTU",null,null,90,"2026-07-15","A"],[188,"HOSPITAL AMERICO BABO","SALA DE QUIMIOTERAPIA 12000BTU (201)","Otro","12000 BTU",null,null,90,"2026-07-15","A"],[189,"HOSPITAL AMERICO BABO","SALA DE QUIROFANO 5TON TIPO CARRIER (202)","Otro","5 TR",null,null,90,"2026-07-15","A"],[190,"HOSPITAL AMERICO BABO","RECEPCION DE CITAS MEDICAS EQUIPO BM SPLITS DE 18000 BTU","Split","18000 BTU","540H40116012B280830804",null,120,"2026-05-15","A"],[191,"HOSPITAL AMERICO BABO","RAYOS X EQUIPO HIUNDAY SPLITS DE 5 TON","Split","5 TR",null,null,120,"2026-05-15","A"],[192,"HOSPITAL AMERICO BABO","SALA DE STAR DE ENFERMERIA EQUIPO HIUNDAY SPLITS DE 12000 BTU","Split","12000 BTU",null,null,120,"2026-05-15","A"],[193,"HOSPITAL AMERICO BABO","SALA DE QUIMIOTERAPIA EQUIPO DE 5 TON HIUNDAY","Otro","5 TR",null,null,120,"2026-05-15","A"],[194,"HOSPITAL AMERICO BABO","QUIMIOTERAPIA SALA DE ESPERA EQUIPO HIUNDAY SPLITS DE 18000 BTU","Split","18000 BTU",null,null,120,"2026-05-15","A"],[195,"HOSPITAL AMERICO BABO","BANCO DE SANGRE 1 EQUIPO HIUNDAY SPLITS DE 24000 BTU","Split","24000 BTU",null,null,120,"2026-05-15","A"],[196,"HOSPITAL AMERICO BABO","BANCO DE SANGRE EQYUIPO HIUNDAY SPLITS DE 12000 BTU","Split","12000 BTU",null,null,120,"2026-05-15","A"],[197,"HOSPITAL AMERICO BABO","EMERGENCIA EQUIPO SPLITS HIUNDAY DE 5 TON","Split","5 TR",null,null,120,"2026-05-15","A"],[198,"HOSPITAL AMERICO BABO","ADMINISTRACION DEL HOPSITAL, EQUIPO DE 5 TON TIPO GABINETE","Otro","5 TR",null,null,120,"2026-05-15","A"],[199,"HOSPITAL AMERICO BABO","PASILLO DE CONSULTA 1 EQUIPO DE 5 TON HIUNDAY","Otro","5 TR",null,null,120,"2026-05-15","A"],[200,"HOSPITAL AMERICO BABO","PASILLOS DE RECEPCION EQUIPO DE 5 TON MILLER","Otro","5 TR",null,null,120,"2026-05-15","A"],[201,"HOSPITAL AMERICO BABO","HOSPITALIZACION HABITACION N.º 1 SPLIT 12000 BTU","Split","12000 BTU",null,null,120,"2026-05-15","A"],[202,"HOSPITAL AMERICO BABO","HOSPITALIZACION HABITACION N.º 2 SPLIT 12000 BTU","Split","12000 BTU",null,null,120,"2026-05-15","A"],[203,"HOSPITAL AMERICO BABO","HOSPITALIZACION HABITACION N.º 3 SPLIT 12000 BTU (203)","Split","12000 BTU",null,null,120,"2026-05-15","A"],[204,"HOSPITAL AMERICO BABO","HOSPITALIZACION HABITACION N.º 4 THL EQ","Otro","",null,null,90,"2026-08-15","A"],[205,"HOSPITAL AMERICO BABO","HOSPITALIZACION HABITACION N.º 5 SPLIT 24000 BTU","Split","24000 BTU",null,null,90,"2026-08-15","A"],[206,"HOSPITAL AMERICO BABO","HOSPITALIZACION HABITACION N.º 6 CHIGO SPLIT 12000 BTU","Split","12000 BTU",null,null,90,"2026-08-15","A"],[207,"HOSPITAL AMERICO BABO","HOSPITALIZACION HABITACION N.º 7 CHIGO SPLIT 12000 BTU","Split","12000 BTU",null,null,90,"2026-08-15","A"],[208,"HOSPITAL AMERICO BABO","HOSPITALIZACION HABITACION N.º 8 CHIGO SPLIT 24000 BTU","Split","24000 BTU",null,null,90,"2026-08-15","A"],[209,"HOSPITAL AMERICO BABO","HOSPITALIZACION HABITACION N.º 9 CHIGO SPLIT 24000 BTU","Split","24000 BTU",null,null,90,"2026-08-15","A"],[210,"HOSPITAL AMERICO BABO","HOSPITALIZACION HABITACION N.º 10 CHIGO SPLIT 18000 BTU","Split","18000 BTU",null,null,90,"2026-08-15","A"],[211,"HOSPITAL AMERICO BABO","HOSPITALIZACION HABITACION N.º 11 CHIGO SPLIT 18000 BTU","Split","18000 BTU",null,null,90,"2026-08-15","A"],[212,"HOSPITAL AMERICO BABO","HOSPITALIZACION HABITACION N.º 5 SPLIT 24000 BTU","Split","24000 BTU",null,null,90,"2026-08-15","A"],[213,"HOSPITAL AMERICO BABO","CASETA DE VIGILANCIA ENTRADA HOSPITAL SPLITS SONEVIEW 12000 BTU","Split","12000 BTU",null,null,90,"2026-07-15","A"],[214,"HOSPITAL AMERICO BABO","ARCHIVO DE RAYOS X, SPLIT 12000 BTU. (205)","Split","12000 BTU",null,null,90,"2026-07-15","A"],[215,"HOSPITAL AMERICO BABO","GERENCIA DEL HOSPITAL, SPLIT 24000BTU (206)","Split","24000 BTU",null,null,90,"2026-07-15","A"],[216,"HOSPITAL AMERICO BABO","CONSULTORIO DE MEDICINA INTERNA. SPLIT 12000BTU (207)","Split","12000 BTU",null,null,90,"2026-07-15","A"],[217,"HOSPITAL AMERICO BABO","CONSULTORIO 8, SIQUIATRIA, SPLIT 12000BTU (208)","Split","12000 BTU",null,null,90,"2026-07-15","A"],[218,"CASONA","CASETA DE VIGILANCIA SPLIT 24000 BTU (209)","Split","24000 BTU",null,null,90,"2026-08-15","B"],[219,"CASONA","SALA PRINCIPAL SPLIT 5 TR VM08041570 (210)","Split","5 TR",null,null,90,"2026-08-15","B"],[220,"CASONA","SALA PRINCIPAL SPLIT 5 TR VM080550036 (211)","Split","5 TR",null,null,90,"2026-08-15","B"],[221,"CASONA","SWITH DOBLE SPLIT 24000 BTU (212)","Split","24000 BTU","C101219911510602130197",null,90,"2026-08-15","B"],[222,"CASONA","SWITH DEL MINISTRO SPLIT 24000 BTU C101219911510602130258 (213)","Split","24000 BTU",null,null,90,"2026-08-15","B"],[223,"CASONA","SALA DEL MINISTRO SPLIT 18000BTU (214)","Split","18000 BTU","C101219911210609150048",null,90,"2026-06-15","B"],[224,"CASONA","SALA DE CONFERENCIA SPLIT 24000BTU (215)","Split","24000 BTU","042663336050800109",null,90,"2026-06-15","B"],[225,"CASONA","DEPOSITO SPLIT 18000BTU (216)","Split","18000 BTU","0026",null,90,"2026-06-15","B"],[226,"CASONA","HAB. AMA DE LLAVES SPLIT 18000BTU C101219911210609150031(217)","Split","18000 BTU",null,null,90,"2026-06-15","B"],[227,"CASONA","HAB. (1) 24000BTU (218)","Otro","24000 BTU","011TANS00527",null,90,"2026-06-15","B"],[228,"CASONA","HAB. (3) 24000 BTU (219)","Otro","24000 BTU","C101219911510602130052",null,90,"2026-07-15","B"],[229,"CASONA","HAB. (4) 24000 BTU (220)","Otro","24000 BTU","C101219911510602130144",null,90,"2026-07-15","B"],[230,"CASONA","HAB. (5) 24000 BTU (221)","Otro","24000 BTU","C101219911510602130078",null,90,"2026-07-15","B"],[231,"CASONA","HAB. (6) 24000 BTU (222)","Otro","24000 BTU","011TAHQ00681",null,90,"2026-07-15","B"],[232,"CASONA","EQUIPO COMPACTO COCINA DE 5 TON","Central / compacto","5 TR",null,null,90,"2026-07-15","B"],[233,"CASONA","HAB. (7) 24000 BTU (223)","Otro","24000 BTU","C101219911510602130259",null,90,"2026-07-15","B"],[234,"CASONA","CASETA VIGILANCIA SPLIT 12000 BTU (233)","Split","12000 BTU","004TATG03129",null,90,"2026-07-15","B"],[235,"TALENTO HUMANO","OFIC. JEFE DPTO. GESTION ORGANIZACIONAL SPLIT 12000 (234)","Split","",null,null,90,"2026-07-15","B"],[236,"TALENTO HUMANO","DPTO GESTIÓN ORGANIZACIONAL SPLIT 12000 BTU (235)","Split","12000 BTU",null,null,90,"2026-07-15","B"],[237,"TALENTO HUMANO","DPTO GESTIÓN ORGANIZACIONAL SPLIT 5 TON HIUNDAY","Split","5 TR",null,null,120,"2026-07-15","B"],[238,"TALENTO HUMANO","PLANIFICACION EQUIPO HIUNDAY DE 5 TON","Otro","5 TR",null,null,120,"2026-07-15","B"],[239,"TALENTO HUMANO","SALA DE PROYECTOS SPLITS DE 3 TON HIUNDAY","Split","3 TR",null,null,120,"2026-07-15","B"],[240,"TALENTO HUMANO","APRENDIZAJE Y BECAS SPLIT 5 TON HIUNDAY","Split","5 TR",null,null,120,"2026-07-15","B"],[241,"TALENTO HUMANO","PLANIFICACION DE LA GERENCIA SPLIT SIRAGON DE 18000 BTU","Split","18000 BTU",null,null,120,"2026-07-15","B"],[242,"TALENTO HUMANO","OFICINA JEFA DE REMUNERACION Y EMPLEO SIRAGON SPLITS DE 24000 BTU","Split","24000 BTU",null,null,90,"2026-08-15","B"],[243,"TALENTO HUMANO","OFIC. ASISTENTE GERENCIA GENERAL DE TALENTO HUMANO (239)","Otro","",null,null,90,"2026-08-15","B"],[244,"TALENTO HUMANO","DPTO EMPLEO Y REMUNERACIÓN SPLIT 5 TR FMO/1204175 (240)","Split","5 TR",null,null,90,"2026-08-15","B"],[245,"TALENTO HUMANO","OFIC. JEFE EMPLEO Y REMUN. SPLIT 24000 BTU (241)","Split","24000 BTU",null,null,90,"2026-06-15","B"],[246,"TALENTO HUMANO","OFIC. GERENTE TALENTO HUMANO (242)","Otro","",null,null,90,"2026-06-15","B"],[247,"TALENTO HUMANO","OFIC. SECRETARIA GCIA. GRAL. TALENTO HUMANO SPLIT 24000 BTU FMO/4162531 (243)","Split","24000 BTU",null,null,90,"2026-06-15","B"],[248,"TALENTO HUMANO","OFIC. GCIA. GRAL PERSONAL SPLIT 12000 BTU (244)","Split","12000 BTU","163500300600174",null,90,"2026-07-15","B"],[249,"TALENTO HUMANO","SALA DE ENTRENAMIENTO 3 SPLIT 5 TR (246)","Split","5 TR","9266410001652",null,90,"2026-07-15","B"],[250,"TALENTO HUMANO","SALA DE ENTRENAMIENTO 4 SPLIT 5 TR (247)","Split","5 TR","9266410001580",null,90,"2026-07-15","B"],[251,"TALENTO HUMANO","GESTIÓN HUMANA COMEDOR SPLIT 12000 BTU (249)","Split","12000 BTU",null,null,90,"2026-08-15","B"],[252,"TALENTO HUMANO","GESTIÓN HUMANA SPLIT 24000 BTU (250)","Split","24000 BTU","0035",null,90,"2026-06-15","B"],[253,"TALENTO HUMANO","GESTIÓN HUMANA SPLIT 12000 BTU (251)","Split","12000 BTU","0034",null,90,"2026-06-15","B"],[254,"TALENTO HUMANO","OFIC. PLANIFICACION GCIA. PERSONAL 5 TR. (252)","Otro","5 TR","0032",null,90,"2026-06-15","B"],[255,"TALENTO HUMANO","OFIC. ENTRENAMIENTO 5 TR B73X91500607331400051- (255)","Otro","5 TR",null,null,90,"2026-07-15","B"],[256,"TALENTO HUMANO","SALA CONFERENCIA SPLIT 5 TR (256)","Split","5 TR",null,null,90,"2026-07-15","B"],[257,"TALENTO HUMANO","SALA ENTRENAMIENTO 1 SPLIT DE 5 TR (257)","Split","5 TR",null,null,90,"2026-07-15","B"],[258,"TALENTO HUMANO","SALA DE ENTRENAMIENTO 2 SPLIT DE 5 TR (258)","Split","5 TR",null,null,90,"2026-07-15","B"],[259,"TALENTO HUMANO","SALA DE PROYECTOS SPLIT 3 TR (290)","Split","3 TR",null,null,90,"2026-07-15","B"],[260,"TALENTO HUMANO","GERENCIA GENERAL DE TALENTO HUMANO 5 TR. (261)","Otro","5 TR",null,null,90,"2026-08-15","B"],[261,"TALENTO HUMANO","OFICINA EQUIPO TECNICO (262)","Otro","",null,null,90,"2026-07-15","B"],[262,"PORTON I","OFIC. PROTECCIÓN INDUSTRIAL SPLIT 24000 BTU. (263)","Split","24000 BTU",null,null,90,"2026-06-15","B"],[263,"PORTON I","SALA DE CONTROL CAMARAS SPLITS DE 3 TON HIUNDAY","Split","3 TR",null,null,120,"2026-05-15","B"],[264,"PORTON I","ROMANA EQUIPO DE VENTANA DE 18000 BTU HIUNDAY","A/A ventana","18000 BTU",null,null,120,"2026-05-15","B"],[265,"PORTON I","SALA DE SUPERVISORES DE VIGILANCIA EQUIPO HIUNDAY DE 5 TON","Otro","5 TR",null,null,120,"2026-05-15","B"],[266,"PORTON I","CONTROL DE ACCESO SPLIT 24000 BTU FMO/4162459 (266)","Split","24000 BTU",null,null,90,"2026-06-15","B"],[267,"PORTON I","OFIC. SECRETARIA PROTECCIÓN INDUSTRIAL SPLIT 240000 BTU (267)","Split","240000 BTU",null,null,90,"2026-06-15","B"],[268,"PORTON I","OFIC. DPTO. PROTECCIÓN INDUSTRIAL 18000BTU (268)","Otro","18000 BTU","031000120",null,90,"2026-06-15","B"],[269,"PORTON I","OFIC. DPTO. PROTECCIÓN INDUSTRIAL 36000BTU (269)","Otro","36000 BTU","MR295009361X",null,90,"2026-06-15","B"],[270,"PORTON I","OFIC. IDENTIFICACIÓN SPLIT 9000 BTU FMO/4162459. (270)","Split","9000 BTU","200310101",null,90,"2026-06-15","B"],[271,"PORTON I","CONTROL DE ACCESO SPLIT 18000 BTU FMO/4162524 (271)","Split","18000 BTU",null,null,90,"2026-06-15","B"],[272,"C-13","CUARTO CAMAREROS A/A VENTANA 18000BTU (284)","A/A ventana","18000 BTU",null,null,90,"2026-07-15","B"],[273,"C-13","CUARTO CAMAREROS A/A VENTANA 18000BTU (285)","A/A ventana","18000 BTU",null,null,90,"2026-07-15","B"],[274,"C-13","COCINA SPLIT 5 TR. FMO/1204174 (287)","Split","5 TR",null,null,90,"2026-07-15","B"],[275,"C-13","SALA COMEDOR SPLIT 5 TR FMO/120542 (288)","Split","5 TR",null,null,90,"2026-07-15","B"],[276,"C-13","SALA COMEDOR SPLIT 5 TR (289)","Split","5 TR",null,null,90,"2026-07-15","B"],[277,"C-13","HAB. 1 SPLIT 24000BTU FMO/4162475 (290)","Split","24000 BTU",null,null,90,"2026-07-15","B"],[278,"C-13","HAB. 1 SPLIT 24000BTU FMO/4162428 (291)","Split","24000 BTU",null,null,90,"2026-07-15","B"],[279,"C-13","SALA DE ESPERA SPLIT 18000 BTU FMO/1203847 (292)","Split","18000 BTU",null,null,90,"2026-07-15","B"],[280,"C-13","SALA DE STAR A/A COMPACTO 5 TR. (293)","Central / compacto","5 TR","P3F080604238",null,90,"2026-07-15","B"],[281,"C-13","RECIBO 5 TR. FMO/0045 (294)","Otro","5 TR",null,null,90,"2026-08-15","B"],[282,"C-13","SALA DE DESCANSO SPLIT 5 TR. (295)","Split","5 TR","95CF09P-0019",null,90,"2026-08-15","B"],[283,"C-13","HAB. N 3 SPLIT. 5 TON","Split","5 TR",null,null,90,"2026-08-15","B"],[284,"C-13","FERRO 10 EQUIPO ROYAL SPLITS DE 12000 BTU","Split","12000 BTU",null,null,120,"2026-07-15","B"],[285,"C-13","HABITACION EQUIPO SONEVIEW DE 12000 BTU","Otro","12000 BTU",null,null,120,"2026-07-15","B"],[286,"C-13","HABITACION EQUIPO HIUNDAY SPLIT DE 3 TON","Split","3 TR",null,null,120,"2026-07-15","B"],[287,"C-13","HABITACION EQUIPO HIUNDAY SPLIT DE 24000 BTU","Split","24000 BTU",null,null,120,"2026-07-15","B"],[288,"C-13","SALA SPLIT 36000BTU FMO/0041. (297)","Split","36000 BTU","4997E056111",null,90,"2026-08-15","B"],[289,"C-13","SALON PRINCIPAL A/A. 5 TR. FMO/0042 (298)","Otro","5 TR",null,null,90,"2026-08-15","B"],[290,"C-13","SALON CENTRAL 5 TR (299)","Central / compacto","5 TR","4997641708",null,90,"2026-08-15","B"],[291,"C-13","SALON CENTRAL 5 TR /0046 (300)","Central / compacto","5 TR","FMO",null,90,"2026-08-15","B"],[292,"C-13","CUARTO DE CHOFERES A/A VENTANA 18000BTU (301)","A/A ventana","18000 BTU","140761438027101872",null,90,"2026-08-15","B"],[293,"C-13","CASILLA DE VIGILANCIA SPLIT MARCA BM 12000 BTU","Split","12000 BTU",null,null,120,"2026-07-15","B"],[294,"C-13","HAB. HUESPEDES SPLIT 24000 BTU (303)","Split","24000 BTU",null,null,90,"2026-08-15","B"],[295,"JUBILADO","SALA PPAL JUBILADOS SPLIT 5 TR. (304)","Split","5 TR",null,null,90,"2026-08-15","B"],[297,"JUBILADO","OFICINA DE LA GERENCIA GENERAL DE OPERACIONES MINERAS SPLTS DE 12000 BTU SONEVIEW","Otro","12000 BTU",null,null,120,"2026-07-15","B"],[298,"JUBILADO","CASITA DE SERVICIOS ADM 1 EQUIPO DAEWOO SPLITS 12 MIL BTU","Split","",null,null,120,"2026-07-15","B"],[299,"JUBILADO","SALA DE REUNIONES PRESID. SPLIT 5 TR (308)","Split","5 TR",null,null,90,"2026-07-15","B"],[300,"JUBILADO","OFIC. PRESIDENTE SPLIT 18000 BTU","Split","18000 BTU",null,null,120,"2026-05-15","B"],[301,"JUBILADO","DTO DE CONTABILIDAD 1 EQUIPO HIUNDAY DE 18000 BTU","Otro","18000 BTU",null,null,120,"2026-05-15","B"],[302,"JUBILADO","DTO DE CONTABILIDAD 2 EQUIPO HIUNDAY DE 18000 BTU","Otro","18000 BTU",null,null,120,"2026-05-15","B"],[303,"JUBILADO","PRESIDENCIA SECRETARIA SIRAGON SPLITS DE 24000 BTU","Split","24000 BTU",null,null,120,"2026-05-15","B"],[304,"JUBILADO","PRESIDENCIA JUNTA DIRECTIVA SIRAGON SPLITS DE 24000 BTU","Split","24000 BTU",null,null,120,"2026-05-15","B"],[305,"JUBILADO","GCIA. GRAL PLANIF. ESTRATEGICA SPLIT 18000 BTU (313)","Split","18000 BTU","B119637047407621150574",null,90,"2026-06-15","B"],[306,"JUBILADO","GCIA COMERCIALIZACIÒN SPLIT 12000 BTU (316)","Split","12000 BTU","C1011219911010612120405",null,90,"2026-06-15","B"],[307,"JUBILADO","DPTO IMPUESTOS SPLIT 12000 BTU (317)","Split","12000 BTU","C1013132007115171220237",null,90,"2026-06-15","B"],[308,"JUBILADO","OFIC. CONTABILIDAD A/A SPLIT 18000 BTU (318)","Split","18000 BTU","5T0708G00230",null,90,"2026-06-15","B"],[309,"JUBILADO","OFIC. CONTABILIDAD SPLIT 18000 BTU (319)","Split","18000 BTU","5T0801G90292",null,90,"2026-06-15","B"],[310,"JUBILADO","ADMINISTRACION DE FINANZAS DAEWOO SPLITS DE 18000 BTU","Split","18000 BTU",null,null,120,"2026-08-15","B"],[311,"JUBILADO","OFIC. PLANIF. FINANCIERA SPLIT 18000 BTU (322)","Split","18000 BTU","5T081G01013",null,90,"2026-06-15","B"],[312,"JUBILADO","OFIC. JEFE PLANIF. FINANCIERA SPLIT 12000BTU (323)","Split","12000 BTU","C101313200711517120120",null,90,"2026-07-15","B"],[313,"JUBILADO","OFIC. GTE COMERC, Y VENTAS DE 24000 BTU (326)","Otro","24000 BTU",null,null,90,"2026-07-15","B"],[314,"JUBILADO","CONTABILIDAD SPLIT DE 18000 BTU (327)","Split","18000 BTU",null,null,90,"2026-07-15","B"],[315,"JUBILADO","OFIC. SEC, DE CONTABILIDAD SPLIT 18000 BTU (329)","Split","18000 BTU",null,null,90,"2026-07-15","B"],[316,"JUBILADO","OFIC. DE ADM. (JEFE DE FINANZA) SPLIT DE 12000 BTU (330","Split","12000 BTU",null,null,90,"2026-07-15","B"],[317,"JUBILADO","OFIC. DE PLANIFICACION E IMPUESTO SPLIT 5 TR (331)","Split","5 TR",null,null,90,"2026-07-15","B"],[318,"JUBILADO","OFIC. DE ADM. FINANCIERA SPLIT DE 18000 BTU (332)","Split","18000 BTU",null,null,90,"2026-07-15","B"],[319,"JUBILADO","PLANIFICACION FINANCIERA SPLIT DE 240000 BTU (333)","Split","240000 BTU",null,null,90,"2026-07-15","B"],[320,"JUBILADO","PLANIFICACION FINANCIERA SPLIT DE 5 TR. (334)","Split","5 TR",null,null,90,"2026-07-15","B"],[321,"JUBILADO","IMPUESTO SPLIT DE 12000 BTU (335)","Split","12000 BTU",null,null,90,"2026-07-15","B"],[322,"JUBILADO","GCIA DE PLANIFICACION DE 24000 BTU. (336)","Otro","24000 BTU",null,null,90,"2026-07-15","B"],[323,"PLANTA DE BRIQUETAS","PLANTA ALTA MANTTO MECANICO A/A COMPACTO 10 TR FMO-1204280 (337)","Central / compacto","10 TR",null,null,90,"2026-08-15","B"],[324,"PLANTA DE BRIQUETAS","PLANTA ALTA MANTTO MECANICO SPLIT 5 TR (338)","Split","5 TR",null,null,90,"2026-08-15","B"],[325,"PLANTA DE BRIQUETAS","PLANTA BAJA MANTTO MEC. SALA SUPERV. A/A COMPACTO 15 TR FMO-1204281(339)","Central / compacto","15 TR",null,null,90,"2026-08-15","B"],[326,"PLANTA DE BRIQUETAS","GCIA. MANTTO MEC. SALA AJUSTE A/A VENTANA 18000 BTU. S:D2014177704123021200 (340)","A/A ventana","18000 BTU",null,null,90,"2026-08-15","B"],[327,"PLANTA DE BRIQUETAS","GCIA. MANTTO MEC. SALA AJUSTE A/A VENTANA 24000 BTU. FMO/1203778 (341)","A/A ventana","24000 BTU",null,null,90,"2026-08-15","B"],[328,"PLANTA DE BRIQUETAS","COMEDOR A/A COMPACTO 15 TR. FMO/1204279 (342)","Central / compacto","15 TR",null,null,90,"2026-08-15","B"],[329,"PLANTA DE BRIQUETAS","COMEDOR SPLIT. 5 TR FMO/1203881 (342)","Split","5 TR",null,null,90,"2026-08-15","B"],[330,"PLANTA DE BRIQUETAS","MANTTO ELECTRICO. A/A COMPACTO 15 TR. S:4904G40573 (343)","Central / compacto","15 TR",null,null,90,"2026-08-15","B"],[331,"PLANTA DE BRIQUETAS","MANTTO ELECTRICO. A/A COMPACTO 15 TR. S:4905G20878 (344)","Central / compacto","15 TR",null,null,90,"2026-06-15","B"],[332,"PLANTA DE BRIQUETAS","AREA TALLER MANTTO ELEC. A/A COMPACTO 15 TR. S:1806007728 (345)","Central / compacto","15 TR",null,null,90,"2026-06-15","B"],[333,"PLANTA DE BRIQUETAS","SALA ANALISIS DE GASES SPLIT 36000 BTU FMO/1204282 (346)","Split","36000 BTU",null,null,90,"2026-07-15","B"],[334,"PLANTA DE BRIQUETAS","OFIC. AREA DE PRODUCCION SPLIT 5 TR. (347)","Split","5 TR",null,null,90,"2026-07-15","B"],[335,"PLANTA DE BRIQUETAS","OFIC. AREA DE PRODUCCION A/A VENTANA 24000 BTU (348)","A/A ventana","24000 BTU",null,null,90,"2026-07-15","B"],[336,"PLANTA DE BRIQUETAS","SALA DE CONTROLES SPLIT. 5 TR (349)","Split","5 TR",null,null,90,"2026-07-15","B"],[337,"PLANTA DE BRIQUETAS","OFIC. SEGURIDAD PATRIMONIAL SPLIT 36000 BTU (350)","Split","36000 BTU",null,null,90,"2026-07-15","B"],[338,"PLANTA DE BRIQUETAS","MANTTO ELECTRICO SPLIT 36000BTU FMO/1203784 (351)","Split","36000 BTU",null,null,90,"2026-06-15","B"],[339,"PLANTA DE BRIQUETAS","PROTECCION INDUSTRIAL SPLIT 24000BTU (352)","Split","24000 BTU",null,null,90,"2026-06-15","B"],[340,"PLANTA DE BRIQUETAS","MANTENIMIENTO MECANICO SALA DE AJUSTES DE 18000 BTU (353)","Otro","18000 BTU",null,null,90,"2026-06-15","B"],[341,"PLANTA DE BRIQUETAS","TAYLOR MODICOM EQUIPO HIUNDAY SPLIT DE 3 TON","Split","3 TR",null,null,90,"2026-06-15","B"],[342,"PLANTA DE BRIQUETAS","PROCESOS ASEGURAMIENTO DE CALIDAD 5 TR. (355)","Otro","5 TR",null,null,90,"2026-06-15","B"],[343,"PLANTA DE BRIQUETAS","ANALISIS DE AGUAS LABORATORIOS SPLIT 240000 BTU (356)","Split","240000 BTU",null,null,90,"2026-06-15","B"],[344,"PMH","JEF. AREAS OPERACIONALES EQUIP.PESADOS A/A VENTANA 18000 BTU (357)","A/A ventana","18000 BTU","C1013794506119223120355",null,90,"2026-07-15","B"],[345,"PMH","AUTOMATIZACIÓN E INSTRUMENTACIÓN A/A COMPACTO 15 TR.(358)","Central / compacto","15 TR",null,null,90,"2026-08-15","B"],[346,"PMH","EDIF. GERENCIA P.M.H SPLIT 18000 BTU S/ 100002690110600258 (359)","Split","18000 BTU",null,null,90,"2026-06-15","B"],[347,"PMH","EDIF. GERENCIA SPLIT 3 TR. FMO/416/2622 (400)","Split","3 TR",null,null,90,"2026-07-15","B"],[348,"PMH","EDIF. GERENCIA SPLIT 3 TR. S/VMO8041540 (401)","Split","3 TR",null,null,90,"2026-07-15","B"],[349,"PMH","EDIF. GERENCIA A/A VENTANA 24000 BTU (402)","A/A ventana","24000 BTU",null,null,90,"2026-07-15","B"],[350,"PMH","SALA B GERENCIA PMH SPLIT 5 TR. FMO/416-2482 (403)","Split","5 TR",null,null,90,"2026-07-15","B"],[351,"PMH","EDIF. GERENCIA SPLIT 24000 BTU. FMO/1254213 (404)","Split","24000 BTU",null,null,90,"2026-07-15","B"],[352,"PMH","EDIF. GERENCIA SPLIT 18000 BTU. (405)","Split","18000 BTU",null,null,90,"2026-07-15","B"],[353,"PMH","EDIF. GERENCIA SPLIT 5 TR (406)","Split","5 TR",null,null,90,"2026-08-15","B"],[354,"PMH","EDIF. GERENCIA SPLIT 18000 BTU. (407)","Split","18000 BTU",null,null,90,"2026-08-15","B"],[355,"PMH","OFIC. SUPERV. SISTEMA OPERACIONES A/A VENTANA 18000BTU FMO/4162627 (408)","A/A ventana","18000 BTU",null,null,90,"2026-08-15","B"],[356,"PMH","ACERO POR KILO DAMASCO DE VENTANA 18000 BTU","A/A ventana","18000 BTU",null,null,60,"2026-07-15","B"],[357,"PMH","SALA ELECTRICA SCADA EQUIPO HIUNDAY DE 5 TON","Otro","5 TR",null,null,60,"2026-07-15","B"],[358,"PMH","SALA DE ESTAR MECANICOS PANEL 10 EQUIPO HIUNDAY DE VENTANA 24000 BTU","A/A ventana","24000 BTU",null,null,60,"2026-07-15","B"],[359,"PMH","TALLER DE LUBRICACION PMH EQUIPO HIUNDAY DE 18000 BTU","Otro","18000 BTU",null,null,60,"2026-07-15","B"],[360,"PMH","OFICNA DEL TURNO TALLER CENTRAL EQUIPO CLARK SPLITS DE 18000 BTU","Split","18000 BTU",null,null,60,"2026-07-15","B"],[361,"PMH","PLANIFICACION EDIFICIO DE PMH PLANTA BAJA HIUNDAY DE 5 TON","Otro","5 TR",null,null,60,"2026-07-15","B"],[362,"PMH","TERCIARIO SOLDADURA KEYSTONE VENTANA DE 18000 BTU","A/A ventana","18000 BTU",null,null,60,"2026-07-15","B"],[363,"PMH","PLANTA DE SECADO ELECTRICOS EQUIPO DE VENTANA DAMASCO DE 5000 BTU","A/A ventana","5000 BTU",null,null,60,"2026-07-15","B"],[364,"PMH","CABOOS PATIO DE VACIO PMH EQUIPO DE VENTANA HIUNDAY DE 24000 BTU","A/A ventana","24000 BTU",null,null,60,"2026-07-15","B"],[365,"PMH","TALLEER DE LUBRICACION SPLITS HIUNDAY DE 12 MIL BTU","Split","",null,null,60,"2026-07-15","B"],[366,"PMH","SALA POLITICA DE PMH KEYSTONE VENTANA DE 18000 BTU","A/A ventana","18000 BTU",null,null,60,"2026-07-15","B"],[367,"PMH","TALLER DE SOLDADURA PMH EQUIPO DE VENTANA HIUNDAY DE 12000 BTU","A/A ventana","12000 BTU",null,null,60,"2026-07-15","B"],[368,"PMH","SUPERVISION DE TURNO TALLER DE CINTAS SPLTS HIUNDAY DE 24000 BTU","Otro","24000 BTU",null,null,60,"2026-07-15","B"],[369,"PMH","SALA ELECTRICA DRAVO EQUIPO HIUNDAY DE 5 TON","Otro","5 TR",null,null,60,"2026-07-15","B"],[370,"PMH","CASA CONTROL 1 SPLIT DE 3 TON HIUNDAY","Split","3 TR",null,null,60,"2026-07-15","B"],[371,"PMH","TALLER DE PMH OFICINA DE SUPERVISION VENTANA MARCA AMANA DE 18000 BTU","A/A ventana","18000 BTU",null,null,60,"2026-07-15","B"],[372,"PMH","OFICINA DEL GERENTE SPLITS DAMASCO DE 12000 BTU","Split","12000 BTU",null,null,60,"2026-07-15","B"],[373,"PMH","OFICINA DE SEGUNDO MOLINO KEYSTONE DE VENTANA DE 18000 BTU","A/A ventana","18000 BTU",null,null,60,"2026-07-15","B"],[374,"PMH","AREA 18 COMEDOR EQUIPO TIPO SPLITS SIRAGON DE 5 TON","Split","5 TR",null,null,60,"2026-07-15","B"],[375,"PMH","SALA DE SUP OMCS VENTANA MARCA AMANA DE 18000 BTU","A/A ventana","18000 BTU",null,null,60,"2026-07-15","B"],[376,"PMH","SALA DE DESCANSO PANEL 10 SPLIT HIUNDAY DE 18000 BTU","Split","18000 BTU",null,null,60,"2026-07-15","B"],[377,"PMH","RETARDADOR DE VAGONES SPLIT 18000BTU (411)","Split","18000 BTU","540N326090143050150849",null,90,"2026-07-15","B"],[378,"DESPACHO INTERNACIONAL","SUPERVISORES DEL AREA DE DESPACHO VENTANA 18000 BTU FMO 1203298 (412)","A/A ventana","18000 BTU",null,"1203298",90,"2026-07-15","B"],[379,"AGENCIA DE BUQUES (MUELLE)","OFICINA PBIP VENTANA DE 18000 BTU (413)","A/A ventana","18000 BTU","PAF071002676",null,90,"2026-08-15","B"],[380,"AGENCIA DE BUQUES (MUELLE)","CASETA PBIP SPLIT 24000 BTU (414)","Split","24000 BTU",null,null,90,"2026-08-15","B"],[381,"AGENCIA DE BUQUES (MUELLE)","OFICINAS GERENCIA DE MUELLE EQUIPO SPLITS HIUNDAY DE 5 TON","Split","5 TR",null,null,90,"2026-08-15","B"],[382,"AGENCIA DE BUQUES (MUELLE)","OFICINAS GERENCIA DE MUELLE 2 EQUIPO SPLITS HIUNDAY DE 5 TON","Split","5 TR",null,null,90,"2026-08-15","B"],[383,"AGENCIA DE BUQUES (MUELLE)","OFICINA DEL GERENTE EQUIPO SPLITS NORVAIR DE 18000 BTU","Split","18000 BTU",null,null,90,"2026-08-15","B"],[384,"AGENCIA DE BUQUES (MUELLE)","CASETA PBIP VENTANA 18000BTU (415)","A/A ventana","18000 BTU",null,null,90,"2026-08-15","B"],[385,"AGENCIA DE BUQUES (MUELLE)","OFIC. RADIO MARINA SPLIT 24000 BTU FMO 416-0272 (416)","Split","24000 BTU",null,null,90,"2026-08-15","B"],[386,"AGENCIA DE BUQUES (MUELLE)","GCIA MUELLE Y TRANSPORTE FLUVIALES SPLIT DE 12000 BTU FMO 1203319 (417)","Split","12000 BTU",null,"1203319",90,"2026-08-15","B"],[387,"AGENCIA DE BUQUES (MUELLE)","OFIC. MUELLE 12000 BTU. (418)","Otro","12000 BTU",null,null,90,"2026-08-15","B"],[388,"AGENCIA DE BUQUES (MUELLE)","OFICINA DE AGENCIA DE BUQUE SPLIT DE 5 TR (419)","Split","5 TR",null,null,90,"2026-08-15","B"],[389,"AGENCIA DE BUQUES (MUELLE)","OFICINA DE AGENCIA DE BUQUE SPLIT DE 5 TR (420)","Split","5 TR",null,null,90,"2026-08-15","B"],[390,"AGENCIA DE BUQUES (MUELLE)","Oficina del Jefe de Agencia de Buque SPLIT DE 12000 BTU (421)","Split","12000 BTU",null,null,90,"2026-08-15","B"],[391,"AGENCIA DE BUQUES (MUELLE)","SALA DE CONFERENCIA DE AGENC. BUQUE SPLIT DE 12000 BTU (422)","Split","12000 BTU",null,null,90,"2026-08-15","B"],[392,"FERROCARRIL","COMEDOR OPERACIONES FFCC 5 TR FMO 1203282 (423)","Otro","5 TR",null,"1203282",90,"2026-06-15","B"],[393,"FERROCARRIL","OFIC. SUPERVISORES 12000 BTU (425)","Otro","12000 BTU","C10101349010842151769",null,90,"2026-06-15","B"],[394,"FERROCARRIL","OFIC SUPERV. OPERACIONES FERROVIARIAS 5 TR FMO 4162549 (426)","Otro","5 TR",null,"4162549",90,"2026-06-15","B"],[395,"FERROCARRIL","OFIC SUPERV. OPERACIONES FERROVIARIAS 5 TR FMO 4162550 (427)","Otro","5 TR",null,"4162550",90,"2026-06-15","B"],[396,"FERROCARRIL","UNIDAD INST. FERROVIARIAS 5 TR FMO 1203743 (428)","Otro","5 TR",null,"1203743",90,"2026-06-15","B"],[397,"FERROCARRIL","DESPACHO A/A SPLIT 12000 BTU (429)","Split","12000 BTU",null,null,90,"2026-06-15","B"],[398,"FERROCARRIL","PLANIFICACIÓN SPLIT 24000 BTU FMO/0075 (430)","Split","24000 BTU",null,null,90,"2026-08-15","B"],[399,"FERROCARRIL","OPERACIONES FERROVIARIAS A/A COMPACTO 5 TR. (431)","Central / compacto","5 TR",null,null,90,"2026-08-15","B"],[400,"FERROCARRIL","OFIC. OPERACIONES FERROVIARIAS A/A VENTANA 18000 BTU FMO/4162534 (432)","A/A ventana","18000 BTU",null,null,90,"2026-08-15","B"],[401,"FERROCARRIL","DESPACHO DE TRENES SPLIT 5 TR FMO/4160353 (434)","Split","5 TR",null,null,90,"2026-06-15","B"],[402,"FERROCARRIL","MANTTO MECANICO DE LOCOMOTORAS SPLITS SIRAGON DE 24000 BTU","Split","24000 BTU",null,null,60,"2026-07-15","B"],[403,"FERROCARRIL","SALA DE STAR DE FFCC EQUIPO HIUNDAY DE 3 TON","Otro","3 TR",null,null,60,"2026-07-15","B"],[404,"FERROCARRIL","COMEDOR DE TALLER SOLDADURA EQUIPO SPLITS SIRAGON DE 24000 BTU","Split","24000 BTU",null,null,60,"2026-07-15","B"],[405,"FERROCARRIL","OFICINA DE LA JEFATURA DE TURNO OPERACIONES HIUNDAY DE 5 TON","Otro","5 TR",null,null,60,"2026-07-15","B"],[406,"FERROCARRIL","LINEA DE SERVICIO HYUNDAI VENTANA DE 24000 BTU","A/A ventana","24000 BTU",null,null,60,"2026-07-15","B"],[407,"FERROCARRIL","CABINA DE FRENADO DE VAGONES SPLITS 18000 BTU","Split","18000 BTU",null,null,60,"2026-07-15","B"],[408,"FERROCARRIL","SUP DE OPERACIONES DAMASCO VENTANA DE 18000 BTU","A/A ventana","18000 BTU",null,null,60,"2026-07-15","B"],[409,"FERROCARRIL","CUARTO DE RUEDAS VENTANA DAMASCO 18OOO BTU","A/A ventana","",null,null,60,"2026-07-15","B"],[410,"FERROCARRIL","S.I.A FFCC CONDESA VENTANA 12000 BTU","A/A ventana","12000 BTU",null,null,60,"2026-07-15","B"],[411,"FERROCARRIL","LINEA DE SERVICIO VAGONES HIUNDAY 3 TON","Otro","3 TR",null,null,60,"2026-07-15","B"],[412,"FERROCARRIL","CTC EQUIPO DE 5 TON HIUNDAY PISO TECHO","Otro","5 TR",null,null,60,"2026-07-15","B"],[413,"ALMACÉN","DEPÓSITO SPLIT 5 TR. FMO/4162626 (437)","Split","5 TR",null,null,90,"2026-07-15","B"],[414,"ALMACÉN","ADUANA Y TRAFICO GAVETA 5 TR (438)","Otro","5 TR",null,null,90,"2026-08-15","B"],[415,"ALMACÉN","OFIC. ALMACEN TEMPORAL DE ADUANA. A/A VENTANA 18000 BTU S/LH354273 (439)","A/A ventana","18000 BTU",null,null,90,"2026-08-15","B"],[416,"ALMACÉN","OFICINAS DE ALMACEN SPLIT 5 TR. (440)","Split","5 TR",null,null,90,"2026-08-15","B"],[417,"ALMACÉN","AREA PATIO A/A SPLIT 18000 BTU (441)","Split","18000 BTU",null,null,90,"2026-08-15","B"],[418,"ALMACÉN","OFICNA DE DESPACHO SUPERVISION EQUIPO DE VENTANA 18000 BTU","A/A ventana","18000 BTU",null,null,90,"2026-08-15","B"],[419,"ALMACÉN","COMEDOR DE ALMACEN EQUIPO HIUNDAY DE 3 TON","Otro","3 TR",null,null,90,"2026-08-15","B"],[420,"ALMACÉN","PLANIFICACION PTO ORDAZ HIUNDAY 3 TON PISO TECHO","Otro","3 TR",null,null,90,"2026-08-15","B"],[421,"ALMACÉN","ADUANA Y TRAFICO GAVETA 5 TR (442)","Otro","5 TR",null,null,90,"2026-08-15","B"],[423,"TELEMÁTICA","SALA DE COMPUTO SPLIT 15 TR FMO/1203888 (444)","Split","15 TR",null,null,90,"2026-08-15","A"],[424,"TELEMÁTICA","SERVICIO TÉCNICO DE CAMARAS OFICINA EQUIPO DE VENTANA HIUNDAY 18000 BTU","A/A ventana","18000 BTU",null,null,120,"2026-05-15","A"],[425,"TELEMÁTICA","CENTRAL DEL TUNEL EQUIPO HIUNDAY SPLITS DE 5 TON","Split","5 TR",null,null,120,"2026-05-15","A"],[426,"TELEMÁTICA","OFICINA DE ADMINISTRACIÓN DE TELEMÁTICA EQUIPO HIUNDAY DE 5 TON SPLITS","Split","5 TR",null,null,120,"2026-05-15","A"],[427,"TELEMÁTICA","SOPORTE TÉCNICO EQUIPO HYUNDAY DE 5 TON SPLITS","Split","5 TR",null,null,120,"2026-05-15","A"],[428,"TELEMÁTICA","CASETA DE REDES ADM 1 HIUNDAY 3 TON","Otro","3 TR",null,null,120,"2026-05-15","A"],[429,"TELEMÁTICA","TALLER DE RADIO HYUNDAI DE 3 TON","Otro","3 TR",null,null,120,"2026-05-15","A"],[430,"TELEMÁTICA","SALA DE OPERACIONES SPLIT 15 TR FMO/1203887 (445)","Split","15 TR",null,null,90,"2026-08-15","A"],[431,"CONTROL CENTRAL","OFICINA JEFATURA DE INSTRUMENTACION CONTROL CENTRAL SPLITS HIUNDAY 24000 BTU","Split","24000 BTU",null,null,90,"2026-07-15","A"],[432,"CONTROL CENTRAL","TALLER DE COMPONENTES ELECTRONICOS SPLIT 3 TR. S/3TIJSA070806784 (446)","Split","3 TR",null,null,90,"2026-07-15","A"],[433,"PROCURA","JEFE DPTO DE COMPRAS NACIONALES SPLIT DE 12000 BTU (447)","Split","12000 BTU",null,null,90,"2026-08-15","B"],[434,"PROCURA","DPTO. CONTRATOS Y SERVICIOS SPLIT 5 TR. FMO/4162483 (448)","Split","5 TR",null,null,90,"2026-08-15","B"],[435,"PROCURA","COMPRAS INTERNACIONALES SPLIT 5 TR. FMO/1203814 (449)","Split","5 TR",null,null,90,"2026-08-15","B"],[436,"PROCURA","PLANIFICACIÓN A/A COMPACTO 5 TR S/P3F070301404 (450)","Central / compacto","5 TR",null,null,90,"2026-06-15","B"],[437,"PROCURA","COORD. GRAL . PLANES ESPECIALES 32000 BTU FMO/1203309 (451)","Otro","32000 BTU",null,null,90,"2026-06-15","B"],[438,"PROCURA","SALA DE COMISIOS SPLIT HIUNDAY 24000 BTU","Split","24000 BTU",null,null,120,"2026-06-15","B"],[439,"PROCURA","COORD. GRAL PLANES ESPECIALES DE COMPRAS SPLIT 5 TR. FMO/4162467 (452)","Split","5 TR",null,null,90,"2026-06-15","B"],[440,"PROCURA","SALA DE REUNIONES COORD. PLANES ESP. COMPRAS EDO. SPLIT 5 TR S/0408402587 (453)","Split","5 TR",null,null,90,"2026-06-15","B"],[441,"PROCURA","OFIC. DE IDENTIFICACIÓN PORTON IV SPLIT 18000 BTU S/C101313200711519120842 (454)","Split","18000 BTU",null,null,90,"2026-07-15","B"],[442,"BOMBEROS","OFIC. SECCIÓN CONTROL DE EMERGENCIAS SPLIT 12000BTU S/094911690700017 (457)","Split","12000 BTU",null,null,90,"2026-08-15","B"],[443,"BOMBEROS","SISOA A/A COMPACTO CENTRAL 10 TR S/644100864D (458)","Central / compacto","10 TR",null,null,90,"2026-06-15","B"],[444,"BOMBEROS","GTE DE SISOA Y OF SEC, DE GTE SPLIT DE 24000 BTU (459)","Split","24000 BTU",null,null,90,"2026-06-15","B"],[445,"BOMBEROS","DPTO. DE GESTION AMBIENTAL SPLIT DE 24000 BTU (460)","Split","24000 BTU",null,null,90,"2026-06-15","B"],[446,"BOMBEROS","OFICINA UNIDAD ASISTENTE ADMINISTRATIVO SPLIT DE 12000 BTU (461)","Split","12000 BTU",null,null,90,"2026-06-15","B"],[447,"BOMBEROS","OFIC. PLANIFINICACION DE GCIA SISOA 18000 BTU (462)","Otro","18000 BTU",null,null,90,"2026-06-15","B"],[448,"BOMBEROS","SALA DE CHARLA SPLIT DE 24000 BTU (463)","Split","24000 BTU",null,null,90,"2026-06-15","B"],[449,"BOMBEROS","PLANIFICACION SISOA SIRAGON SPLITS DE 18000 BTU","Split","18000 BTU",null,null,90,"2026-06-15","B"],[450,"BOMBEROS","OFICINA GESTION AMBIENTAL SPLIT DE 24000 BTU (465)","Split","24000 BTU",null,null,90,"2026-06-15","B"],[451,"BOMBEROS","OFICINA DPTO. AMBIENTE SPLIT DE 18000 BTU (466)","Split","18000 BTU",null,null,90,"2026-06-15","B"],[452,"BOMBEROS","OFICINA BOMBERO VENTANA 180000 BTU (467)","A/A ventana","180000 BTU",null,null,90,"2026-06-15","B"],[453,"TRANSPORTACIÓN","DPTO. EQUIPOS PESADOS SPLIT 18000BTU S/C101056120308711130005 (468)","Split","18000 BTU",null,null,90,"2026-07-15","B"],[454,"TRANSPORTACIÓN","JEFE DPTO. EQUIPOS LIVIANOS SPLIT 18000BTU S/C1010561203087111130017 (469)","Split","18000 BTU",null,null,90,"2026-07-15","B"],[455,"TRANSPORTACIÓN","OFIC. SUP. EQUIPOS LIVIANOS A/A VENTANA 18000BTU S/1418950000900 (470)","A/A ventana","18000 BTU",null,null,90,"2026-07-15","B"],[456,"TRANSPORTACIÓN","OFIC. JEFES DE SECCIÓN A/A VENTANA 18000BTU S/STO801F02790 (471)","A/A ventana","18000 BTU",null,null,90,"2026-07-15","B"],[457,"TRANSPORTACIÓN","OFIC. TALLER ELÉCTRICO A/A VENTANA 18000BTU FMO/4162652 (472)","A/A ventana","18000 BTU",null,null,90,"2026-07-15","B"],[458,"TRANSPORTACIÓN","PLANIFICACIÓN DE TRANSPORTE SPLIT 5 TR (DP) (473)","Split","5 TR",null,null,90,"2026-08-15","B"],[459,"TRANSPORTACIÓN","ESTACION DE SERVICIO BOMBA EQUIPO DE VENTANA HIUNDAY DE 12000 BTU","A/A ventana","12000 BTU",null,null,90,"2026-07-15","B"],[460,"TRANSPORTACIÓN","TRANSPORTE SUPERVISION EQUIPO DE VENTANA HIUNDAY DE 24000 BTU","A/A ventana","24000 BTU",null,null,90,"2026-07-15","B"],[461,"TRANSPORTACIÓN","TOOL ROOM EQUIPO DE VENTANA HIUNDAY DE 24000 BTU","A/A ventana","24000 BTU",null,null,90,"2026-07-15","B"],[462,"TRANSPORTACIÓN","COMEDOR DE LIVIANOS EQUIPO DE 5 TON HIUNDAY","Otro","5 TR",null,null,90,"2026-07-15","B"],[463,"TRANSPORTACIÓN","JEFE DE SECCION DE FLOTA SPLITS SIRAGON DE 18000 BTU","Split","18000 BTU",null,null,90,"2026-07-15","B"],[464,"TRANSPORTACIÓN","OFICINA DE DESPACHO DE FLOTA SPLITS SIRAGON 12000 BTU","Split","12000 BTU",null,null,90,"2026-07-15","B"],[465,"TRANSPORTACIÓN","GERENCIA OFICINAS SPLITS HIUNDAY DE 5 TON","Split","5 TR",null,null,90,"2026-07-15","B"],[466,"TRANSPORTACIÓN","SALA DE DESCANSO CHOFERES HIUNDAY SPLITS DE 3 TON","Split","3 TR",null,null,90,"2026-07-15","B"],[467,"TRANSPORTACIÓN","CONTRATOS DE LA GERENCIA DE TRANSPÓRTE HIUNDAY DE 5 TON PISO TECHO","Otro","5 TR",null,null,90,"2026-07-15","B"],[468,"TRANSPORTACIÓN","ALMACEN DE REPUESTOS SPLIT 5 TR S/900637019081 (474)","Split","5 TR",null,null,90,"2026-08-15","B"],[469,"TRANSPORTACIÓN","OFIC. DE CAUCHO SPLIT 12000BTU S/STO712501925 (475)","Split","12000 BTU",null,null,90,"2026-08-15","B"],[470,"GERENCIA DE SERVICIOS","TALLER MANTTO. HIDRAULICOS A/A VENTANA 36000BTU FMO/0053 (478)","A/A ventana","36000 BTU",null,null,90,"2026-07-15","B"],[471,"GERENCIA DE SERVICIOS","SALA DE REUNIONES SPLIT 5 TR S/6938M4205123406 (479","Split","5 TR",null,null,90,"2026-07-15","B"],[472,"GERENCIA DE SERVICIOS","SECRETARIA GERENTE SPLIT 18000BTU S/STO71200524 (500)","Split","18000 BTU",null,null,90,"2026-07-15","B"],[473,"GERENCIA DE SERVICIOS","DPTO. SERVICIOS GENERALES SPLIT 5 TR FMO/1204054 (501)","Split","5 TR",null,null,90,"2026-07-15","B"],[474,"GERENCIA DE SERVICIOS","OFIC. JEFE SECCIÓN AREAS EXTERNAS VENTANA 18000BTU FMO/1203851(502)","A/A ventana","18000 BTU",null,null,90,"2026-07-15","B"],[475,"GERENCIA DE SERVICIOS","PAPELERIA EQUIPO DE 5 TON HIUNDAY","Otro","5 TR",null,null,120,"2026-05-15","B"],[476,"GERENCIA DE SERVICIOS","OFICINA DEL JEFE DE DPTO SERVICIOS GENERALES, EQUIPO SPLITS HIUNDAY DE 24000 BTU","Split","24000 BTU",null,null,120,"2026-05-15","B"],[477,"GERENCIA DE SERVICIOS","COMEDOR DE SERVICIOS LIMPIEZA EQUIPO DE VENTANA DE 18000 BTU","A/A ventana","18000 BTU",null,null,120,"2026-05-15","B"],[478,"GERENCIA DE SERVICIOS","OFICNA DE GERENTE SERVICIOS SPLIT SIRAGON DE 18000 BTU","Split","18000 BTU",null,null,120,"2026-05-15","B"],[479,"GERENCIA DE SERVICIOS","DPTO DE PLANIFICACION DE SERVICIOS EQUIPO HIUNDAY DE 5 TON","Otro","5 TR",null,null,120,"2026-05-15","B"],[480,"GERENCIA DE SERVICIOS","OFICINA DE SOLDADORES DAMASCO DE VENTANA DE 5000 BTU","A/A ventana","5000 BTU",null,null,120,"2026-05-15","B"],[481,"GERENCIA DE SERVICIOS","OFICINA DE LA GERENCIA GENERAL DE TRANSPORTE Y SERV SONEVIEW SPLITS DE 24000 BTU","Split","24000 BTU",null,null,90,"2026-06-15","B"],[482,"AUDITORIA INTERNA","OFICINAS 3 TON PISO TECHO HIUNDAY 1","Otro","3 TR",null,null,120,"2026-06-15","B"],[483,"AUDITORIA INTERNA","SALA DE CONFERECNIAS HIUNDAY SPLITS DE 24000 BTU","Split","24000 BTU",null,null,120,"2026-06-15","B"],[484,"AUDITORIA INTERNA","OFICINAS 3 TON PISO TECHO HIUNDAY 2","Otro","3 TR",null,null,120,"2026-06-15","B"],[485,"AUDITORIA INTERNA","AUDITORIA OFICNA DE GERENTE EQUIPO SONEVIEW SPLITS DE 12000 BTU","Split","12000 BTU",null,null,120,"2026-06-15","B"],[486,"AUDITORIA INTERNA","OFICINAS EQUIPO HIUNDAY SPLITS DE 24000 BTU","Split","24000 BTU",null,null,120,"2026-06-15","B"],[487,"PARQUE ECOLÓGICO","MILICIA NUEVA OFICINA EQUIPO HIUNDAY DE 3 TON","Otro","3 TR",null,null,120,"2026-06-15","B"],[488,"SERVICIOS INDUSTRIALES","JEFE DPTO. SERVICIOS INDUSTRIALES 5 TR (509)","Otro","5 TR",null,null,90,"2026-08-15","B"],[489,"SERVICIOS INDUSTRIALES","SALA DE ESTAR REFRIGERACION INDUSTRIALES SONEVIEW SPLITS DE 12000 BTU","Split","12000 BTU",null,null,120,"2026-05-15","B"],[490,"SERVICIOS INDUSTRIALES","SALA DE ESTAR ELECTRICOS INDUSTRIALES SONEVIEW SPLITS DE 12000 BTU","Split","12000 BTU",null,null,120,"2026-05-15","B"],[491,"SERVICIOS INDUSTRIALES","OFICINA DE SUP DE REFRIGERACION SIRAGO SPLITS DE 24000 BTU","Split","24000 BTU",null,null,120,"2026-05-15","B"],[492,"SERVICIOS INDUSTRIALES","COMEDOR DE SERVICIOS INDUSTRIALES SPLIT 5 TR (511)","Split","5 TR","90039029296",null,90,"2026-08-15","B"],[493,"SERVICIOS INDUSTRIALES","OFIC. JEFE DPTO DE TELECOMUNICACIONES SPLIT 12000 BTU (513)","Split","12000 BTU",null,null,90,"2026-08-15","B"],[494,"C-11","GERENTE DE SISTEMA DE GESTION A/A DE 5 TR FMO 416-2662 (516)","Otro","5 TR",null,null,90,"2026-07-15","B"],[495,"C-11","OFIC. SISTEMA GESTION A/A VENTANA 12.000 BTU F M O- 416 2657 (517)","A/A ventana","",null,null,90,"2026-07-15","B"],[496,"C-11","OFIC. SISTEMA GESTION A/A SPLIT 24.000 BTU F M O- 1203339 (518)","Split","",null,null,90,"2026-07-15","B"],[497,"C-11","OFIC. SISTEMA GESTION A/A SPLIT 24.000 BTU F M O- 4162639 (519)","Split","",null,null,90,"2026-07-15","B"],[498,"C-11","OFIC. PRINCIPAL DPTO SISTEMA GESTION A/A SPLIT 5 TR FMO 4162512 (520)","Split","5 TR",null,"4162512",90,"2026-07-15","B"],[499,"C-11","OFIC. PRINCIPAL A/A SPLIT 5 TR FMO 4162513 (521)","Split","5 TR",null,"4162513",90,"2026-07-15","B"],[500,"C-11","SALA CONFERENCIA A/A SPLIT 24000 BTU FMO 4162594 (522)","Split","24000 BTU",null,"4162594",90,"2026-07-15","B"],[501,"C-11","OFIC. SISTEMA GESTION A/A VENTANA DE 18000 BTU FMO 1203335 (523)","A/A ventana","18000 BTU",null,"1203335",90,"2026-07-15","B"],[502,"COMISARIATO","OFICINA JEFATURA AREA COMISARIATO SPLIT 12000 BTU (524)","Split","12000 BTU",null,null,90,"2026-08-15","B"],[503,"COMISARIATO","OFIC. RECIBO DE MERCANCIA SPLIT DE 12000 BTU (525)","Split","12000 BTU",null,null,90,"2026-08-15","B"],[504,"COMISARIATO","COMISARIATO SPLIT 5 TR. (526)","Split","5 TR",null,null,90,"2026-08-15","B"],[505,"COMISARIATO","COMISARIATO SPLIT 5 TR. (527)","Split","5 TR",null,null,90,"2026-08-15","B"],[506,"COMISARIATO","COMISARIATO SPLIT 5 TR. (528)","Split","5 TR",null,null,90,"2026-08-15","B"],[507,"COMISARIATO","COMISARIATO SPLIT 5 TR. (529)","Split","5 TR",null,null,90,"2026-08-15","B"],[508,"COMISARIATO","SECCION DE OPERACIÓN Y ABORDO SPLIT DE 5 TR. (530)","Split","5 TR",null,null,90,"2026-08-15","B"],[509,"COMISARIATO","DPTO. PREV. Y CONTROL DE PERDIDA SPLIT DE 5 TR (531)","Split","5 TR",null,null,90,"2026-08-15","B"],[510,"COMISARIATO","COMISARIATO SPLIT 5 TR. (532)","Split","5 TR",null,null,90,"2026-08-15","B"],[511,"GERENCIA GENERAL DE JEFATURA DE PROYECTOS","GERENCIA GENERAL DE PROYECTOS SPLIT DE 15 TR. (533)","Split","15 TR",null,null,90,"2026-08-15","B"],[512,"GERENCIA GENERAL DE JEFATURA DE PROYECTOS","GESTION DEL CONOCIMIENTO EQUIPO GCHV 3 TON SPLITS","Split","3 TR",null,null,90,"2026-08-15","B"],[513,"GERENCIA GENERAL DE JEFATURA DE PROYECTOS","PLANOTECA EUIPO GCHV 3 TON SPLITS","Split","3 TR",null,null,90,"2026-08-15","B"],[514,"GERENCIA GENERAL DE JEFATURA DE PROYECTOS","JEFATURA DE PROYECTOS DE 24000 BTU (534)","Otro","24000 BTU",null,null,90,"2026-08-15","B"],[515,"GERENCIA GENERAL DE JEFATURA DE PROYECTOS","JEFATURA DE PROYECTOS SPLIT DE 18000 BTU (535)","Split","18000 BTU",null,null,90,"2026-08-15","B"],[516,"GERENCIA GENERAL DE JEFATURA DE PROYECTOS","JEFATURA DE PROYECTOS DE 24000 BTU (536)","Otro","24000 BTU",null,null,90,"2026-08-15","B"],[517,"GERENCIA GENERAL DE JEFATURA DE PROYECTOS","GCIA DE PROYECTO SPLIT 5 TR. (537)","Split","5 TR",null,null,90,"2026-08-15","B"],[518,"GERENCIA GENERAL DE JEFATURA DE PROYECTOS","OFIC. DE TRANSPORTACION SPLIT 5 TR (538)","Split","5 TR",null,null,90,"2026-08-15","B"],[519,"GERENCIA GENERAL DE JEFATURA DE PROYECTOS","OFIC. DE TRANSPORTACION SPLIT 5 TR (539)","Split","5 TR",null,null,90,"2026-08-15","B"],[521,"PLANTA DE AGUA Y HIELO","SUPERVISION DE AGUA Y HIELO EQUUIPO DE VENTA DE 18000 BTU","Otro","18000 BTU",null,null,120,"2026-05-15","B"],[522,"PLANTA DE AGUA Y HIELO","DPTO DE AGUA Y HIELO HIUNDAY SPLITS DE 3 TON","Split","3 TR",null,null,120,"2026-05-15","B"]];

function cargarInventarioFMO() {
  let seq = 0;
  return INVENTARIO_FMO.map((r) => {
    seq += 1;
    const [n, area, ubic, tipo, cap, serial, fmo, freq, ult, crit] = r;
    return {
      id: uid(),
      nombre: fmo ? "FMO-" + fmo : "REF-" + String(n || seq).padStart(3, "0"),
      tipo, gerencia: area, ubicacion: ubic, marcaModelo: "",
      serial: serial || "", refrigerante: "No determinado", anio: "", capacidad: cap || "",
      criticidad: crit, intervaloDias: freq, ultimoPrev: ult, tempMin: "", tempMax: "",
    };
  });
}

export default function TPMFMO() {
  const [usuario, setUsuario] = useState(null);
  const [perfil, setPerfil] = useState(null); /* { rol, orgId, nombre } del usuario que inició sesión */
  const [autListo, setAutListo] = useState(false);
  const [cuentaOpen, setCuentaOpen] = useState(false); /* modal Mi cuenta */
  const [menuAbierto, setMenuAbierto] = useState(false); /* menu del encabezado en movil */
  const [recuperando, setRecuperando] = useState(false); /* pantalla de nueva contraseña (enlace de recuperación) */
  const [equipos, setEquipos] = useState([]);
  const [atenciones, setAtenciones] = useState([]);
  const [lecturas, setLecturas] = useState([]);
  const [jornadas, setJornadas] = useState([]);
  const [aires, setAires] = useState([]);
  const [observaciones, setObservaciones] = useState([]);
  const [ordenes, setOrdenes] = useState([]);
  const [amef, setAmef] = useState({});
  const [costos, setCostos] = useState({}); /* id de atención -> costos (solo admin/jefe) */
  const [fotos, setFotos] = useState([]); /* fotos de evidencia ya subidas (enlaces) */
  const [fotosOK, setFotosOK] = useState(false); /* la tabla fotos existe en Supabase */
  const [fotosPend, setFotosPend] = useState([]); /* fotos comprimidas esperando subir */
  const [visor, setVisor] = useState(null); /* { lista, i, titulo } */
  const [areas, setAreas] = useState([]); /* áreas de trabajo de la empresa */
  const [areasError, setAreasError] = useState(null); /* fallo al cargar áreas (no confundir con "no hay áreas") */
  const [recursos, setRecursos] = useState([]); /* inventario de recursos por área */
  const [areaActiva, setAreaActiva] = useState(() => { try { return localStorage.getItem("tpm-fmo-area") || null; } catch (e) { return null; } });
  const [miembros, setMiembros] = useState([]); /* perfiles de la empresa (gestión de usuarios) */
  const [invitaciones, setInvitaciones] = useState([]); /* invitaciones pendientes */
  const [preseleccion, setPreseleccion] = useState(null); /* equipo elegido desde su tarjeta para registrar falla/preventivo */
  const [focoEquipo, setFocoEquipo] = useState(null); /* saltar a un equipo concreto desde las alertas */
  const [editAtencion, setEditAtencion] = useState(null); /* atención que se está editando */
  const leerHashEq = () => { try { const m = (window.location.hash || "").match(/eq=([\w-]+)/); return m ? m[1] : null; } catch (e) { return null; } };
  const [qrPendiente, setQrPendiente] = useState(() => { const h = leerHashEq(); try { if (h) sessionStorage.setItem("mantta-qr", h); return h || sessionStorage.getItem("mantta-qr"); } catch (e) { return h; } });
  const [qrEquipo, setQrEquipo] = useState(null); /* equipo abierto al escanear su etiqueta */
  const [tab, setTab] = useState("tablero");
  useEffect(() => { try { if (window.innerWidth > 640) return; const nav = document.querySelector(".nav-tabs"); const b = nav && nav.querySelector('button[data-activa="1"]'); if (nav && b) nav.scrollLeft = b.offsetLeft - nav.clientWidth / 2 + b.clientWidth / 2; } catch (e) {} }, [tab]);
  const [tema, setTema] = useState(() => { try { return localStorage.getItem("tpm_tema") || "auto"; } catch (e) { return "auto"; } });
  const cambiarTema = (t) => { setTema(t); try { localStorage.setItem("tpm_tema", t); } catch (e) {} };
  const [aviso, setAviso] = useState(null);
  const [cargado, setCargado] = useState(false);
  const [enLinea, setEnLinea] = useState(typeof navigator !== "undefined" ? navigator.onLine : true);
  const [pendientes, setPendientes] = useState(0);
  const sincronizando = useRef(false);

  const claveCache = usuario ? `tpm-fmo-cache-${usuario.id}` : null;
  const claveOutbox = usuario ? `tpm-fmo-pendientes-${usuario.id}` : null;

  /* ---- sesión ---- */
  useEffect(() => {
    if (!supabase) { setAutListo(true); return; }
    const K = "tpm-fmo-usuario";
    const guardar = (u) => { try { localStorage.setItem(K, JSON.stringify({ id: u.id, email: u.email })); } catch (e) {} };
    const leerCache = () => { try { return JSON.parse(localStorage.getItem(K) || "null"); } catch (e) { return null; } };
    const sinRed = () => typeof navigator !== "undefined" && navigator.onLine === false;
    /* Si hay internet usa la sesión real de Supabase; si NO hay internet, conserva el
       último usuario que inició sesión (para que la app abra offline y no te saque al login). */
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user || null;
      if (u) { guardar(u); setUsuario(u); }
      else setUsuario(sinRed() ? leerCache() : null);
      setAutListo(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_ev, session) => {
      if (_ev === "PASSWORD_RECOVERY") { setRecuperando(true); return; }
      const u = session?.user || null;
      if (u) { guardar(u); setUsuario(u); }
      else setUsuario(sinRed() ? leerCache() : null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  /* ---- conexión ---- */
  useEffect(() => {
    const on = () => setEnLinea(true);
    const off = () => setEnLinea(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);

  /* ---- cola de cambios pendientes (registrar sin internet) ---- */
  const leerOutbox = () => { try { return JSON.parse(localStorage.getItem(claveOutbox)) || []; } catch (e) { return []; } };
  const escribirOutbox = (xs) => {
    try { localStorage.setItem(claveOutbox, JSON.stringify(xs)); } catch (e) { /* sin espacio */ }
    setPendientes(xs.length);
  };

  const sincronizar = async () => {
    if (!supabase || !usuario || sincronizando.current) return;
    sincronizando.current = true;
    let cola = leerOutbox();
    while (cola.length) {
      const op = cola[0];
      try {
        let q;
        if (op.op === "delete") q = await supabase.from(op.tabla).delete().eq("id", op.id);
        else q = await supabase.from(op.tabla).upsert(op.datos);
        if (q.error && op.tabla === "costos" && q.error.code) { cola = cola.slice(1); escribirOutbox(cola); continue; } /* costos: sin permiso o tabla no creada, no frena la cola */
        if (q.error) throw q.error;
        cola = cola.slice(1);
        escribirOutbox(cola);
      } catch (e) { break; }
    }
    sincronizando.current = false;
  };

  const persistir = (ops) => {
    escribirOutbox([...leerOutbox(), ...ops]);
    sincronizar();
  };

  useEffect(() => { if (enLinea && usuario) sincronizar(); }, [enLinea, usuario]);
  useEffect(() => {
    if (!usuario) return;
    const t = setInterval(sincronizar, 30000);
    return () => clearInterval(t);
  }, [usuario]);
  useEffect(() => { if (enLinea && pendientes === 0 && fotosPend.length && fotosOK) subirFotos(); }, [enLinea, pendientes, fotosPend.length, fotosOK]);
  useEffect(() => {
    if (!usuario) return;
    const t = setInterval(() => { if (leerOutbox().length === 0) subirFotos(); }, 30000);
    return () => clearInterval(t);
  }, [usuario, fotosOK]);

  /* ---- carga inicial: nube primero, caché local sin conexión ---- */
  useEffect(() => {
    if (!usuario || !supabase) return;
    setCargado(false);
    (async () => {
      try {
        const [eq, at, le, jo] = await Promise.all([
          supabase.from("equipos").select("*").order("gerencia").order("nombre"),
          supabase.from("atenciones").select("*").order("creado", { ascending: false }),
          supabase.from("lecturas").select("*").order("creado", { ascending: false }),
          supabase.from("jornadas").select("*").order("fecha_inicio", { ascending: false }),
        ]);
        if (eq.error || at.error || le.error || jo.error) throw (eq.error || at.error || le.error || jo.error);
        setEquipos(eq.data.map(deEquipoDB));
        setAtenciones(at.data.map(deAtencionDB));
        setLecturas(le.data.map(deLecturaDB));
        setJornadas(jo.data.map(deJornadaDB));
        try {
          const ai = await supabase.from("aires_montados").select("*").order("fecha_montaje", { ascending: false });
          if (!ai.error && ai.data) setAires(ai.data.map(deAireDB));
        } catch (e2) { /* tabla de aires aún no creada */ }
        try {
          const ob = await supabase.from("observaciones").select("*").order("creado", { ascending: false });
          if (!ob.error && ob.data) setObservaciones(ob.data.map(deObservacionDB));
        } catch (e3) { /* tabla de observaciones aún no creada */ }
        try {
          const or = await supabase.from("ordenes").select("*").order("creado", { ascending: false });
          if (!or.error && or.data) setOrdenes(or.data.map(deOrdenDB));
        } catch (e4) { /* tabla de ordenes aún no creada */ }
        try {
          const am = await supabase.from("amef_scores").select("*");
          if (!am.error && am.data) { const o = {}; am.data.forEach((r) => { o[r.causa] = { g: +r.g || 5, d: +r.d || 5 }; }); setAmef(o); }
        } catch (e5) { /* tabla amef_scores aún no creada */ }
        try {
          const ar = await supabase.from("areas").select("*").order("orden").order("creado");
          if (ar.error && !/42P01|PGRST20|does not exist/i.test(String(ar.error.code || "") + " " + String(ar.error.message || ""))) setAreasError(ar.error.message || "No se pudieron cargar las áreas.");
          if (!ar.error && ar.data) { setAreasError(null); const lista = ar.data.map(deAreaDB); setAreas(lista); if (lista.length && (!areaActiva || !lista.some((x) => x.id === areaActiva))) { setAreaActiva(lista[0].id); try { localStorage.setItem("tpm-fmo-area", lista[0].id); } catch (e) {} } }
        } catch (e6) { /* tabla areas aún no creada (multi-área sin activar) */ }
        try {
          const rc = await supabase.from("recursos").select("*").order("nombre");
          if (!rc.error && rc.data) setRecursos(rc.data.map(deRecursoDB));
        } catch (e7) { /* tabla recursos aún no creada (inventario sin activar) */ }
        try {
          const pf = await supabase.from("perfiles").select("rol,org_id,nombre").eq("id", usuario.id).maybeSingle();
          if (!pf.error && pf.data) { const p = { rol: pf.data.rol, orgId: pf.data.org_id, nombre: pf.data.nombre }; setPerfil(p); try { localStorage.setItem("tpm-fmo-perfil", JSON.stringify(p)); } catch (e6) {} }
        } catch (e6) { /* perfil aún no disponible */ }
        try {
          const co = await supabase.from("costos").select("*");
          if (!co.error && co.data) { const o = {}; co.data.forEach((r) => { o[r.id] = deCostoDB(r); }); setCostos(o); }
        } catch (e8) { /* tabla costos aún no creada o sin permiso */ }
        try {
          const fo = await supabase.from("fotos").select("*").order("creado");
          if (!fo.error && fo.data) { setFotos(fo.data.map(deFotoDB)); setFotosOK(true); }
        } catch (e9) { /* tabla fotos aún no creada */ }
      } catch (e) {
        try {
          const c = JSON.parse(localStorage.getItem(claveCache));
          if (c) { setEquipos(c.equipos || []); setAtenciones(c.atenciones || []); setLecturas(c.lecturas || []); setJornadas(c.jornadas || []); setAires(c.aires || []); setObservaciones(c.observaciones || []); setOrdenes(c.ordenes || []); setAmef(c.amef || {}); setCostos(c.costos || {}); setFotos(c.fotos || []); setFotosOK(!!c.fotosOK); }
        } catch (e2) { /* sin caché */ }
        try { const p = JSON.parse(localStorage.getItem("tpm-fmo-perfil") || "null"); if (p) setPerfil(p); } catch (e3) { /* sin perfil en caché */ }
      }
      setPendientes(leerOutbox().length);
      setCargado(true);
      sincronizar();
    })();
  }, [usuario]);

  /* ---- caché local ---- */
  useEffect(() => {
    if (!cargado || !claveCache) return;
    try { localStorage.setItem(claveCache, JSON.stringify({ equipos, atenciones, lecturas, jornadas, aires, observaciones, ordenes, amef, costos, fotos, fotosOK })); } catch (e) { /* lleno */ }
  }, [equipos, atenciones, lecturas, jornadas, aires, observaciones, ordenes, amef, costos, fotos, fotosOK, cargado, claveCache]);

  /* ---- gestión de usuarios: cargar al abrir la pestaña (solo admin) ---- */
  useEffect(() => { if (tab === "usuarios" && perfil?.rol === "admin") cargarUsuarios(); }, [tab]);
  useEffect(() => { if (tab === "aires" && area && !area.usaInstalados) setTab("tablero"); if (tab === "inventario" && area && !area.usaInventario) setTab("tablero"); }, [areaActiva]);

  const notificar = (m) => { setAviso(m); setTimeout(() => setAviso(null), 2600); };
  /* ---- QR: abrir el equipo escaneado (#eq=<id>) ---- */
  useEffect(() => {
    const f = () => { const h = leerHashEq(); if (h) { try { sessionStorage.setItem("mantta-qr", h); } catch (e) {} setQrPendiente(h); } };
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  useEffect(() => {
    if (!qrPendiente || !usuario) return;
    const terminar = () => { setQrPendiente(null); try { sessionStorage.removeItem("mantta-qr"); window.history.replaceState(null, "", window.location.pathname + window.location.search); } catch (e) {} };
    const eq = equipos.find((e) => e.id === qrPendiente);
    if (eq) { if (eq.areaId && eq.areaId !== areaActiva) cambiarArea(eq.areaId); setQrEquipo(eq); terminar(); }
    else if (cargado && enLinea && !sincronizando.current) { const t = setTimeout(() => { notificar("Este equipo no pertenece a tu cuenta o ya no existe"); terminar(); }, 2500); return () => clearTimeout(t); }
  }, [qrPendiente, equipos, usuario, cargado]);

  /* confirmación propia (las ventanas nativas del navegador pueden estar bloqueadas) */
  const [confirmacion, setConfirmacion] = useState(null);
  const pedirConfirmacion = (mensaje, alConfirmar) => setConfirmacion({ mensaje, alConfirmar });
  /* ---- fotos de evidencia: cola local + subida firmada a Cloudinary ---- */
  const clavePendFotos = usuario ? `mantta-fotos-pend-${usuario.id}` : null;
  const leerPendFotos = () => { try { return JSON.parse(localStorage.getItem(clavePendFotos)) || []; } catch (e) { return []; } };
  const guardarPendFotos = (xs) => { try { localStorage.setItem(clavePendFotos, JSON.stringify(xs)); } catch (e) { notificar("Sin espacio en el dispositivo para guardar las fotos pendientes"); } setFotosPend(xs); };
  useEffect(() => { if (clavePendFotos) setFotosPend(leerPendFotos()); }, [clavePendFotos]);
  const encolarFotos = (atencionId, equipoId, nuevas) => {
    if (!nuevas || !nuevas.length) return;
    guardarPendFotos([...leerPendFotos(), ...nuevas.map((f) => ({ id: uid(), atencionId, equipoId, momento: f.momento, dataUrl: f.dataUrl, creado: new Date().toISOString() }))]);
  };
  const fotosDe = (atencionId) => {
    const orden = (a, b) => (a.momento === b.momento ? String(a.creado).localeCompare(String(b.creado)) : a.momento === "antes" ? -1 : 1);
    return [...fotos.filter((f) => f.atencionId === atencionId), ...fotosPend.filter((p) => p.atencionId === atencionId).map((p) => ({ id: p.id, atencionId, momento: p.momento, url: p.dataUrl, pendiente: true, autor: usuario && usuario.id, creado: p.creado }))].sort(orden);
  };
  const tokenSesion = async () => { try { const { data } = await supabase.auth.getSession(); return data && data.session ? data.session.access_token : null; } catch (e) { return null; } };
  const subiendoFotos = useRef(false);
  const avisoFotos = useRef(false);
  const subirFotos = async () => {
    if (!supabase || !usuario || subiendoFotos.current || !fotosOK) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    const cola = leerPendFotos(); if (!cola.length) return;
    subiendoFotos.current = true;
    try {
      const token = await tokenSesion(); if (!token) return;
      const enCola = new Set(leerOutbox().filter((o) => o.tabla === "atenciones").map((o) => o.datos && o.datos.id));
      let firma = null;
      for (const p of cola) {
        if (enCola.has(p.atencionId)) continue; /* primero debe subir el registro */
        if (!firma || Date.now() / 1000 - firma.timestamp > 1800) {
          const r = await fetch("/api/fotos", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ accion: "firmar" }) });
          const j = await r.json().catch(() => ({}));
          if (!r.ok || !j.signature) throw new Error(j.error || "No se pudo autorizar la subida de fotos");
          firma = j;
        }
        const fd = new FormData();
        fd.append("file", dataUrlABlob(p.dataUrl), "foto.jpg");
        fd.append("api_key", firma.apiKey); fd.append("timestamp", String(firma.timestamp)); fd.append("folder", firma.folder); fd.append("signature", firma.signature);
        const up = await fetch(`https://api.cloudinary.com/v1_1/${firma.cloudName}/image/upload`, { method: "POST", body: fd });
        const uj = await up.json().catch(() => ({}));
        if (!up.ok || !uj.secure_url) throw new Error((uj.error && uj.error.message) || "Cloudinary rechazó la foto");
        const fila = { id: p.id, atencion_id: p.atencionId, equipo_id: p.equipoId || null, url: uj.secure_url, public_id: uj.public_id, momento: p.momento, ancho: uj.width || null, alto: uj.height || null };
        const ins = await supabase.from("fotos").insert(fila);
        const err = ins.error ? String(ins.error.code || "") + " " + String(ins.error.message || "") : "";
        if (err && !/23505/.test(err)) {
          if (/23503|Máximo|foreign/i.test(err)) { guardarPendFotos(leerPendFotos().filter((x) => x.id !== p.id)); continue; } /* el registro ya no existe o ya tiene 4 */
          throw new Error("No se pudo guardar el enlace de la foto");
        }
        setFotos((fs) => [...fs.filter((f) => f.id !== p.id), deFotoDB({ ...fila, autor: usuario.id, creado: new Date().toISOString() })]);
        guardarPendFotos(leerPendFotos().filter((x) => x.id !== p.id));
      }
      avisoFotos.current = false;
    } catch (e) {
      if (!avisoFotos.current) { avisoFotos.current = true; notificar("Fotos en espera: " + (e.message || "se reintentará")); }
    } finally { subiendoFotos.current = false; }
  };
  const puedeBorrarFoto = (f) => !!f && (f.pendiente || rol === "admin" || rol === "jefe" || (!!usuario && f.autor === usuario.id && Date.now() - new Date(f.creado).getTime() < 864e5));
  const borrarFoto = (f) => {
    pedirConfirmacion("¿Eliminar esta foto? No se puede recuperar.", async () => {
      if (f.pendiente) { guardarPendFotos(leerPendFotos().filter((x) => x.id !== f.id)); setVisor(null); notificar("Foto quitada"); return; }
      if (typeof navigator !== "undefined" && navigator.onLine === false) { notificar("Necesitas conexión para eliminar fotos"); return; }
      try {
        const token = await tokenSesion();
        const r = await fetch("/api/fotos", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ accion: "borrar", id: f.id }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || "No se pudo eliminar la foto");
        const d = await supabase.from("fotos").delete().eq("id", f.id);
        if (d.error) throw new Error("No se pudo eliminar la foto");
        setFotos((fs) => fs.filter((x) => x.id !== f.id)); setVisor(null); notificar("Foto eliminada");
      } catch (e) { notificar(e.message || "No se pudo eliminar la foto"); }
    });
  };
  const verFotos = (lista, i, titulo) => setVisor({ lista, i: i || 0, titulo: titulo || "", ts: Date.now() });

  const agregarEquipo = (e) => {
    const nuevo = { id: uid(), ...e, areaId: areaActiva };
    setEquipos((xs) => [...xs, nuevo]);
    persistir([{ tabla: "equipos", op: "upsert", datos: aEquipoDB(nuevo, usuario.id) }]);
    notificar("Equipo agregado al inventario");
  };
  const editarEquipo = (act) => {
    setEquipos((xs) => xs.map((e) => (e.id === act.id ? act : e)));
    persistir([{ tabla: "equipos", op: "upsert", datos: aEquipoDB(act, usuario.id) }]);
    notificar("Ficha del equipo actualizada");
  };
  const reemplazarEquipo = (viejoId, nuevo) => {
    const viejo = equipos.find((e) => e.id === viejoId);
    const nuevoEq = { id: uid(), estado: "activo", ...nuevo, areaId: areaActiva };
    const viejoRet = viejo ? { ...viejo, estado: "retirado", fechaRetiro: hoy(), reemplazo: nuevoEq.nombre } : null;
    setEquipos((xs) => [...xs.map((e) => (e.id === viejoId && viejoRet ? viejoRet : e)), nuevoEq]);
    const ops = [{ tabla: "equipos", op: "upsert", datos: aEquipoDB(nuevoEq, usuario.id) }];
    if (viejoRet) ops.push({ tabla: "equipos", op: "upsert", datos: aEquipoDB(viejoRet, usuario.id) });
    persistir(ops);
    notificar("Equipo reemplazado \u00b7 " + (viejo ? viejo.nombre : "") + " \u2192 " + nuevoEq.nombre + " (histórico conservado)");
  };
  const irAEquipo = (codigo) => {
    setFocoEquipo({ codigo, ts: Date.now() });
    setTab("equipos");
  };
  const pedirEditarAtencion = (a) => { setEditAtencion({ ...a, ts: Date.now() }); setTab("atencion"); };
  /* costos de una atención: guarda, actualiza o borra (solo si el usuario puede verlos) */
  const opsCosto = (id, c) => {
    if (c === undefined) return [];
    if (c === null || totalCosto(c) + numCosto(c.horasHombre) === 0) {
      if (!costos[id]) return [];
      setCostos((o) => { const n = { ...o }; delete n[id]; return n; });
      return [{ tabla: "costos", op: "delete", id }];
    }
    const limpio = { repuestos: numCosto(c.repuestos), servicio: numCosto(c.servicio), horasHombre: numCosto(c.horasHombre), manoObra: numCosto(c.manoObra) };
    setCostos((o) => ({ ...o, [id]: limpio }));
    return [{ tabla: "costos", op: "upsert", datos: aCostoDB(id, limpio) }];
  };
  const actualizarAtencion = (a0) => {
    const { _costo, _fotos, ...a } = a0;
    const base = atenciones.find((x) => x.id === a.id) || {};
    const completo = { ...base, ...a };
    setAtenciones((as) => as.map((x) => (x.id === a.id ? completo : x)));
    persistir([{ tabla: "atenciones", op: "upsert", datos: aAtencionDB(completo, usuario.id) }, ...(verCostos ? opsCosto(a.id, _costo) : [])]);
    encolarFotos(a.id, completo.equipoId, _fotos);
    setEditAtencion(null);
    notificar("Registro actualizado");
  };
  const irARegistrar = (equipoId, modo) => {
    setPreseleccion({ equipoId, modo, ts: Date.now() });
    setTab("atencion");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const eliminarEquipo = (id) => {
    const eq = equipos.find((e) => e.id === id);
    pedirConfirmacion(`¿Eliminar ${eq ? eq.nombre : "el equipo"} y todo su historial?`, () => {
      setEquipos((xs) => xs.filter((e) => e.id !== id));
      setAtenciones((as) => as.filter((a) => a.equipoId !== id));
      setLecturas((ls) => ls.filter((l) => l.equipoId !== id));
      persistir([{ tabla: "equipos", op: "delete", id }]); /* la BD borra en cascada atenciones y lecturas */
      notificar("Equipo eliminado");
    });
  };
  const registrarAtencion = (a0) => {
    const { _costo, _fotos, ...a } = a0;
    const esParcial = a.tipo === "preventiva" && a.reinicia === false;
    const nueva = { id: uid(), ...a, nota: esParcial ? ("[PARCIAL] " + (a.nota || "")).trim() : a.nota };
    setAtenciones((as) => [nueva, ...as]);
    const ops = [{ tabla: "atenciones", op: "upsert", datos: aAtencionDB(nueva, usuario.id) }, ...(verCostos ? opsCosto(nueva.id, _costo) : [])];
    encolarFotos(nueva.id, a.equipoId, _fotos);
    if (a.tipo === "preventiva") {
      if (!esParcial) {
        const eq = equipos.find((e) => e.id === a.equipoId);
        if (eq) {
          const act = { ...eq, ultimoPrev: a.fecha };
          setEquipos((xs) => xs.map((e) => (e.id === a.equipoId ? act : e)));
          ops.push({ tabla: "equipos", op: "upsert", datos: aEquipoDB(act, usuario.id) });
        }
        /* al hacer el preventivo COMPLETO, se cierra el pendiente de "falta completo" si existía */
        observaciones
          .filter((o) => o.equipoId === a.equipoId && o.estado !== "resuelta" && String(o.texto || "").indexOf("preventivo COMPLETO") >= 0)
          .forEach((o) => {
            const act2 = { ...o, estado: "resuelta", resuelto: new Date().toISOString() };
            setObservaciones((xs) => xs.map((x) => (x.id === o.id ? act2 : x)));
            ops.push({ tabla: "observaciones", op: "upsert", datos: aObservacionDB(act2, usuario.id) });
          });
        notificar("Preventivo registrado · semáforo reiniciado");
      } else {
        const tareasTxt = (a.tareas || []).join(", ");
        const obs = { id: uid(), estado: "pendiente", creado: new Date().toISOString(), resuelto: "", equipoId: a.equipoId,
          texto: "Falta preventivo COMPLETO (limpieza de serpentines / condensador). El " + a.fecha + " se hizo parcial" + (tareasTxt ? " (" + tareasTxt + ")" : "") + ".",
          autor: a.tecnico || "", origen: "preventiva" };
        setObservaciones((xs) => [obs, ...xs]);
        ops.push({ tabla: "observaciones", op: "upsert", datos: aObservacionDB(obs, usuario.id) });
        notificar("Preventivo parcial registrado · se dejó pendiente el preventivo completo");
      }
    } else notificar("Falla registrada");
    persistir(ops);
  };
  const eliminarAtencion = (id) => {
    const a = atenciones.find((x) => x.id === id);
    const tipoTxt = a && a.tipo === "preventiva" ? "preventivo" : "falla";
    pedirConfirmacion(`¿Eliminar este registro de ${tipoTxt}? Se quitará del historial y del análisis (Pareto, horas fuera, disponibilidad).`, () => {
      setAtenciones((as) => as.filter((x) => x.id !== id));
      setCostos((o) => { if (!o[id]) return o; const n = { ...o }; delete n[id]; return n; }); /* la BD los borra en cascada */
      const pend = leerPendFotos(); if (pend.some((p) => p.atencionId === id)) guardarPendFotos(pend.filter((p) => p.atencionId !== id));
      const suyas = fotos.filter((f) => f.atencionId === id);
      if (suyas.length) {
        setFotos((fs) => fs.filter((f) => f.atencionId !== id)); /* la BD borra los enlaces en cascada */
        tokenSesion().then((token) => token && suyas.filter(puedeBorrarFoto).forEach((f) => fetch("/api/fotos", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ accion: "borrar", id: f.id }) }).catch(() => {})));
      }
      persistir([{ tabla: "atenciones", op: "delete", id }]);
      notificar("Registro eliminado del historial");
    });
  };
  const registrarLectura = (l) => {
    const nueva = { id: uid(), ...l };
    setLecturas((ls) => [nueva, ...ls]);
    persistir([{ tabla: "lecturas", op: "upsert", datos: aLecturaDB(nueva, usuario.id) }]);
    notificar(l.fuera ? "Lectura registrada · ¡FUERA DE RANGO!" : "Lectura registrada");
  };
  /* ---- observaciones / pendientes por equipo ---- */
  const agregarObservacion = (o) => {
    const nueva = { id: uid(), estado: "pendiente", creado: new Date().toISOString(), resuelto: "", ...o };
    setObservaciones((xs) => [nueva, ...xs]);
    persistir([{ tabla: "observaciones", op: "upsert", datos: aObservacionDB(nueva, usuario.id) }]);
    notificar("Pendiente anotado en el equipo");
  };
  const resolverObservacion = (id) => {
    const o = observaciones.find((x) => x.id === id);
    if (!o) return;
    const act = { ...o, estado: o.estado === "resuelta" ? "pendiente" : "resuelta", resuelto: o.estado === "resuelta" ? "" : new Date().toISOString() };
    setObservaciones((xs) => xs.map((x) => (x.id === id ? act : x)));
    persistir([{ tabla: "observaciones", op: "upsert", datos: aObservacionDB(act, usuario.id) }]);
    notificar(act.estado === "resuelta" ? "Pendiente marcado como resuelto" : "Pendiente reabierto");
  };
  const eliminarObservacion = (id) => {
    setObservaciones((xs) => xs.filter((x) => x.id !== id));
    persistir([{ tabla: "observaciones", op: "delete", id }]);
  };
  const cargarEjemplo = () => {
    const d = datosDeEjemplo();
    const a = areaActiva || null;
    setEquipos(d.equipos.map((e) => ({ ...e, areaId: a })));
    setAtenciones(d.atenciones);
    setLecturas(d.lecturas);
    setJornadas(d.jornadas.map((j) => ({ ...j, areaId: a })));
    setOrdenes(d.ordenes.map((o) => ({ ...o, areaId: a })));
    setRecursos(d.recursos.map((r) => ({ ...r, areaId: a })));
    notificar("Datos de ejemplo cargados (demostración)");
  };
  const cargarReal = () => {
    const ejecutar = async () => {
      if (!enLinea) { notificar("Se necesita internet para la carga masiva inicial"); return; }
      notificar("Cargando Programa 2026 a la nube…");
      const lote = cargarInventarioFMO().map((e) => aEquipoDB({ ...e, areaId: areaActiva }, usuario.id));
      try {
        for (let i = 0; i < lote.length; i += 100) {
          const { error } = await supabase.from("equipos").upsert(lote.slice(i, i + 100));
          if (error) throw error;
        }
        const { data, error } = await supabase.from("equipos").select("*").order("gerencia").order("nombre");
        if (error) throw error;
        setEquipos(data.map(deEquipoDB));
        setTab("tablero");
        notificar("Programa 2026 cargado en la nube · " + lote.length + " equipos");
      } catch (e) {
        notificar("Error al cargar: revisa la conexión e intenta de nuevo");
      }
    };
    if (equipos.length) pedirConfirmacion("Esto reemplazará los datos actuales por el inventario del Programa 2026 (" + INVENTARIO_FMO.length + " equipos).", ejecutar);
    else ejecutar();
  };

  const vaciarTodo = () => {
    pedirConfirmacion("¿Borrar TODOS los equipos, atenciones y lecturas de la cuenta (en la nube y en este dispositivo)? Esta acción no se puede deshacer.", async () => {
      if (!enLinea) { notificar("Se necesita internet para vaciar la nube"); return; }
      try {
        await supabase.from("equipos").delete().not("id", "is", null); /* cascada borra atenciones y lecturas */
        await supabase.from("jornadas").delete().not("id", "is", null);
        try { await supabase.from("aires_montados").delete().not("id", "is", null); } catch (e) { /* sin tabla */ }
        try { await supabase.from("observaciones").delete().not("id", "is", null); } catch (e) { /* sin tabla */ }
        try { await supabase.from("ordenes").delete().not("id", "is", null); } catch (e) { /* sin tabla */ }
        try { await supabase.from("amef_scores").delete().not("causa", "is", null); } catch (e) { /* sin tabla */ }
        escribirOutbox([]);
        setEquipos([]); setAtenciones([]); setLecturas([]); setJornadas([]); setAires([]); setObservaciones([]); setOrdenes([]); setAmef({}); setTab("tablero");
        notificar("Sistema reiniciado · datos borrados");
      } catch (e) { notificar("Error al vaciar: intenta de nuevo"); }
    });
  };

  const registrarJornada = (j) => {
    const nueva = { id: uid(), ...j, areaId: areaActiva };
    setJornadas((js) => [nueva, ...js]);
    const fecha = j.fechaFin || j.fechaInicio;
    const ops = [{ tabla: "jornadas", op: "upsert", datos: aJornadaDB(nueva, usuario.id) }];
    /* equipos atendidos: si la jornada trae equiposIds, se usan esos; si no, toda el área */
    const idsAtendidos = (j.equiposIds && j.equiposIds.length)
      ? j.equiposIds
      : equipos.filter((e) => gerenciaDe(e) === j.gerencia).map((e) => e.id);
    const tareasJ = j.tareas || [];
    const nuevasAt = [];
    idsAtendidos.forEach((id) => {
      const eq = equipos.find((e) => e.id === id);
      if (!eq) return;
      /* 1) reinicia el semáforo del equipo */
      const act = { ...eq, ultimoPrev: fecha };
      ops.push({ tabla: "equipos", op: "upsert", datos: aEquipoDB(act, usuario.id) });
      /* 2) genera un preventivo individual por equipo (alimenta el análisis y el estudio) */
      if (tareasJ.length) {
        const at = { id: uid(), equipoId: id, tipo: "preventiva", fecha, causa: "", horasFuera: 0,
          kgGas: 0, presion: 0, tecnico: j.tecnico || "", nota: `Jornada · ${j.gerencia}`, tareas: tareasJ };
        nuevasAt.push(at);
        ops.push({ tabla: "atenciones", op: "upsert", datos: aAtencionDB(at, usuario.id) });
      }
    });
    if (nuevasAt.length) setAtenciones((as) => [...nuevasAt, ...as]);
    setEquipos((xs) => xs.map((e) => (idsAtendidos.includes(e.id) ? { ...e, ultimoPrev: fecha } : e)));
    persistir(ops);
    notificar(`Jornada registrada · ${idsAtendidos.length} equipo(s)${tareasJ.length ? " · preventivos individuales generados" : ""}`);
  };
  const eliminarJornada = (id) => {
    const j = jornadas.find((x) => x.id === id);
    pedirConfirmacion(
      `¿Eliminar la jornada de "${j ? j.gerencia : ""}"? Se quitará del listado. Los preventivos individuales que haya generado NO se borran (elimínalos desde el historial de cada equipo si hace falta).`,
      () => {
        setJornadas((js) => js.filter((x) => x.id !== id));
        persistir([{ tabla: "jornadas", op: "delete", id }]);
        notificar("Jornada eliminada");
      }
    );
  };
  const actualizarJornada = (id, data) => {
    const jo = jornadas.find((x) => x.id === id);
    if (!jo) return;
    const actualizada = { ...jo, ...data };
    setJornadas((js) => js.map((j) => (j.id === id ? actualizada : j)));
    /* solo actualiza el registro de la jornada; no se regeneran preventivos ni se tocan equipos -> el análisis queda intacto */
    persistir([{ tabla: "jornadas", op: "upsert", datos: aJornadaDB(actualizada, usuario.id) }]);
    notificar("Jornada actualizada");
  };

  /* ---- aires montados (instalaciones nuevas) ---- */
  const registrarAire = (a) => {
    const nuevo = { id: uid(), ...a, areaId: areaActiva };
    setAires((xs) => [nuevo, ...xs]);
    persistir([{ tabla: "aires_montados", op: "upsert", datos: aAireDB(nuevo, usuario.id) }]);
    notificar("Equipo instalado registrado");
  };
  const eliminarAire = (id) => {
    const a = aires.find((x) => x.id === id);
    pedirConfirmacion(`¿Eliminar el equipo instalado en "${a ? a.lugar : ""}"?`, () => {
      setAires((xs) => xs.filter((x) => x.id !== id));
      persistir([{ tabla: "aires_montados", op: "delete", id }]);
      notificar("Equipo instalado eliminado");
    });
  };
  const actualizarAire = (id, data) => {
    const a = aires.find((x) => x.id === id);
    if (!a) return;
    const act = { ...a, ...data };
    setAires((xs) => xs.map((x) => (x.id === id ? act : x)));
    persistir([{ tabla: "aires_montados", op: "upsert", datos: aAireDB(act, usuario.id) }]);
    notificar("Equipo instalado actualizado");
  };
  const aireAlPlan = (a) => {
    pedirConfirmacion(`¿Agregar "${a.lugar}" al inventario de mantenimiento preventivo? Se creará su ficha con preventivo cada 90 días.`, () => {
      agregarEquipo({
        nombre: a.codigoVisco || ("AIRE-" + (a.n || String(Date.now()).slice(-4))),
        tipo: TIPOS_EQUIPO.includes(a.tipo) ? a.tipo : "Otro",
        gerencia: a.lugar, ubicacion: a.lugar, marcaModelo: a.marca || "",
        serial: a.serial || "", refrigerante: "No determinado", anio: (a.fechaMontaje || "").slice(0, 4),
        capacidad: a.capacidad || "", criticidad: "B", intervaloDias: 90,
        ultimoPrev: a.fechaMontaje || hoy(), tempMin: "", tempMax: "",
      });
    });
  };

  const cerrarSesion = async () => {
    try { localStorage.removeItem("tpm-fmo-usuario"); } catch (e) {}
    try { localStorage.removeItem("tpm-fmo-perfil"); } catch (e) {}
    try { await supabase.auth.signOut(); } catch (e) { /* sin conexión */ }
    setUsuario(null); setPerfil(null);
    setEquipos([]); setAtenciones([]); setLecturas([]); setJornadas([]); setAires([]); setObservaciones([]); setOrdenes([]); setAmef({}); setAreas([]); setRecursos([]); setTab("tablero");
  };

  /* ---- filtrado por área activa (multi-área) ---- */
  const hayAreas = areas.length > 0;
  const area = useMemo(() => areas.find((a) => a.id === areaActiva) || null, [areas, areaActiva]);
  const enArea = (aid) => !hayAreas || !areaActiva || !aid || aid === areaActiva;
  const cambiarArea = (id) => { setAreaActiva(id); try { localStorage.setItem("tpm-fmo-area", id); } catch (e) {} };
  const equiposF = useMemo(() => equipos.filter((e) => enArea(e.areaId)), [equipos, areaActiva, hayAreas]);
  const idsArea = useMemo(() => new Set(equiposF.map((e) => e.id)), [equiposF]);
  const atencionesF = useMemo(() => atenciones.filter((a) => idsArea.has(a.equipoId)), [atenciones, idsArea]);
  const lecturasF = useMemo(() => lecturas.filter((l) => idsArea.has(l.equipoId)), [lecturas, idsArea]);
  const observacionesF = useMemo(() => observaciones.filter((o) => idsArea.has(o.equipoId)), [observaciones, idsArea]);
  const ordenesF = useMemo(() => ordenes.filter((o) => enArea(o.areaId)), [ordenes, areaActiva, hayAreas]);
  const jornadasF = useMemo(() => jornadas.filter((j) => enArea(j.areaId)), [jornadas, areaActiva, hayAreas]);
  const airesF = useMemo(() => aires.filter((x) => enArea(x.areaId)), [aires, areaActiva, hayAreas]);
  const recursosF = useMemo(() => recursos.filter((r) => enArea(r.areaId)), [recursos, areaActiva, hayAreas]);

  const equiposActivos = useMemo(() => equiposF.filter((e) => e.estado !== "retirado"), [equiposF]);
  const alertasPrev = useMemo(
    () => equiposActivos.map((e) => ({ e, s: estadoEquipo(e) })).filter((x) => x.s.nivel !== "ok")
      .sort((a, b) => (a.e.criticidad === b.e.criticidad ? b.s.uso - a.s.uso : a.e.criticidad.localeCompare(b.e.criticidad))),
    [equiposActivos]
  );
  const alertasTemp = useMemo(
    () => equiposActivos.map((e) => {
      const ls = lecturasF.filter((l) => l.equipoId === e.id);
      return ls.length && ls[0].fuera ? { e, l: ls[0] } : null;
    }).filter(Boolean),
    [equiposActivos, lecturasF]
  );
  const nAlertas = alertasPrev.length + alertasTemp.length;

  const crearOrden = (o) => {
    const nueva = { ...o, id: uid(), estado: "abierta", fechaCreada: hoy(), areaId: areaActiva };
    setOrdenes((os) => [nueva, ...os]);
    persistir([{ tabla: "ordenes", op: "upsert", datos: aOrdenDB(nueva, usuario.id) }]);
    notificar("Orden creada");
  };
  const actualizarOrden = (id, cambios) => {
    const base = ordenes.find((x) => x.id === id);
    const act = { ...(base || {}), ...cambios, id };
    setOrdenes((os) => os.map((x) => (x.id === id ? act : x)));
    persistir([{ tabla: "ordenes", op: "upsert", datos: aOrdenDB(act, usuario.id) }]);
  };
  const eliminarOrden = (id) => {
    pedirConfirmacion("¿Eliminar esta orden de trabajo?", () => {
      setOrdenes((os) => os.filter((x) => x.id !== id));
      persistir([{ tabla: "ordenes", op: "delete", id }]);
    });
  };

  /* ---- gestión de usuarios (solo admin, requiere conexión) ---- */
  const cargarUsuarios = async () => {
    if (!supabase) return;
    try {
      const [pf, iv] = await Promise.all([
        supabase.from("perfiles").select("id,rol,nombre,email").order("nombre"),
        supabase.from("invitaciones").select("*").eq("estado", "pendiente").order("creado", { ascending: false }),
      ]);
      if (!pf.error && pf.data) setMiembros(pf.data);
      if (!iv.error && iv.data) setInvitaciones(iv.data);
    } catch (e) { /* sin conexión: la pestaña queda vacía */ }
  };

  const cambiarRolMiembro = async (id, rol) => {
    try {
      const q = await supabase.from("perfiles").update({ rol }).eq("id", id);
      if (q.error) throw q.error;
      setMiembros((xs) => xs.map((m) => (m.id === id ? { ...m, rol } : m)));
      notificar("Rol actualizado");
    } catch (e) { notificar("No se pudo cambiar el rol"); }
  };

  const quitarMiembro = (id) => {
    pedirConfirmacion("¿Quitar a esta persona de la empresa? Perderá el acceso a los datos.", async () => {
      try {
        const q = await supabase.from("perfiles").delete().eq("id", id);
        if (q.error) throw q.error;
        setMiembros((xs) => xs.filter((m) => m.id !== id));
        notificar("Miembro quitado");
      } catch (e) { notificar("No se pudo quitar al miembro"); }
    });
  };

  const invitarUsuario = async (nombre, email, rol) => {
    const e = (email || "").trim().toLowerCase();
    if (!e) { notificar("Escribe un correo"); return; }
    try {
      const q = await supabase.from("invitaciones").insert({ email: e, rol, org_id: perfil?.orgId, nombre: (nombre || "").trim() });
      if (q.error) throw q.error;
      notificar("Invitación creada");
      cargarUsuarios();
    } catch (er) { notificar("No se pudo crear la invitación"); }
  };

  const recargarAreas = async () => {
    try {
      const ar = await supabase.from("areas").select("*").order("orden").order("creado");
      if (ar.error) { setAreasError(ar.error.message || "No se pudieron cargar las áreas."); return; }
      const lista = (ar.data || []).map(deAreaDB); setAreas(lista); setAreasError(null);
      if (lista.length && (!areaActiva || !lista.some((x) => x.id === areaActiva))) { setAreaActiva(lista[0].id); try { localStorage.setItem("tpm-fmo-area", lista[0].id); } catch (e) {} }
    } catch (e) { setAreasError("Sin conexión. Revisa tu internet e intenta de nuevo."); }
  };
  const crearArea = async (a) => {
    try {
      const payload = aAreaDB({ ...a, id: uid(), _colsCostos: areas.some((x) => x._colsCostos) }, perfil?.orgId);
      const q = await supabase.from("areas").insert(payload).select().single();
      if (q.error) throw q.error;
      const nueva = deAreaDB(q.data);
      setAreas((xs) => [...xs, nueva]);
      cambiarArea(nueva.id);
      notificar("Área creada");
    } catch (e) { notificar("No se pudo crear el área"); }
  };
  const actualizarArea = async (id, cambios, silencio) => {
    try {
      const actual = areas.find((x) => x.id === id) || {};
      const merged = { ...actual, ...cambios, id };
      const q = await supabase.from("areas").update(aAreaDB(merged, perfil?.orgId)).eq("id", id);
      if (q.error) throw q.error;
      setAreas((xs) => xs.map((x) => (x.id === id ? merged : x)));
      if (!silencio) notificar("Área actualizada");
    } catch (e) { notificar("No se pudo actualizar el área"); }
  };
  const eliminarArea = (id) => {
    if (areas.length <= 1) { notificar("Debe quedar al menos un área"); return; }
    pedirConfirmacion("¿Eliminar esta área? Solo se puede si no tiene equipos asignados.", async () => {
      try {
        const q = await supabase.from("areas").delete().eq("id", id);
        if (q.error) throw q.error;
        const resto = areas.filter((x) => x.id !== id);
        setAreas(resto);
        if (areaActiva === id && resto.length) cambiarArea(resto[0].id);
        notificar("Área eliminada");
      } catch (e) { notificar("No se pudo eliminar. Reasigna primero sus equipos a otra área."); }
    });
  };

  /* ---- inventario de recursos ---- */
  const crearRecurso = async (x) => {
    try {
      const payload = aRecursoDB({ ...x, id: uid(), areaId: areaActiva }, perfil?.orgId);
      const q = await supabase.from("recursos").insert(payload).select().single();
      if (q.error) throw q.error;
      setRecursos((xs) => [...xs, deRecursoDB(q.data)]);
      notificar("Recurso agregado");
    } catch (e) { notificar("No se pudo agregar el recurso"); }
  };
  const actualizarRecurso = async (id, cambios) => {
    try {
      const actual = recursos.find((x) => x.id === id) || {};
      const merged = { ...actual, ...cambios, id };
      setRecursos((xs) => xs.map((x) => (x.id === id ? merged : x)));
      const q = await supabase.from("recursos").update(aRecursoDB(merged, perfil?.orgId)).eq("id", id);
      if (q.error) throw q.error;
    } catch (e) { notificar("No se pudo actualizar el recurso"); }
  };
  const ajustarStock = (id, delta) => {
    const r = recursos.find((x) => x.id === id); if (!r) return;
    actualizarRecurso(id, { cantidad: Math.max(0, (+r.cantidad || 0) + delta) });
  };
  const eliminarRecurso = (id) => {
    pedirConfirmacion("¿Eliminar este recurso del inventario?", async () => {
      try {
        const q = await supabase.from("recursos").delete().eq("id", id);
        if (q.error) throw q.error;
        setRecursos((xs) => xs.filter((x) => x.id !== id));
        notificar("Recurso eliminado");
      } catch (e) { notificar("No se pudo eliminar el recurso"); }
    });
  };

  const renombrarMiembro = async (id, nombre) => {
    const n = (nombre || "").trim();
    if (!n) { notificar("Escribe un nombre"); return; }
    try {
      const q = await supabase.from("perfiles").update({ nombre: n }).eq("id", id);
      if (q.error) throw q.error;
      setMiembros((xs) => xs.map((m) => (m.id === id ? { ...m, nombre: n } : m)));
      if (id === usuario.id) setPerfil((p) => (p ? { ...p, nombre: n } : p));
      notificar("Nombre actualizado");
    } catch (e) { notificar("No se pudo guardar el nombre"); }
  };

  const cancelarInvitacion = async (id) => {
    try {
      const q = await supabase.from("invitaciones").delete().eq("id", id);
      if (q.error) throw q.error;
      setInvitaciones((xs) => xs.filter((i) => i.id !== id));
      notificar("Invitación cancelada");
    } catch (e) { notificar("No se pudo cancelar"); }
  };


  const guardarAmef = (causa, campo, val) => {
    const base = amef[causa] || {};
    const act = { g: +(base.g || 5), d: +(base.d || 5), [campo]: +val };
    setAmef((prev) => ({ ...prev, [causa]: act }));
    persistir([{ tabla: "amef_scores", op: "upsert", datos: { causa, user_id: usuario.id, g: act.g, d: act.d } }]);
  };

  /* ---- permisos por rol (admin, jefe, supervisor, tecnico) ---- */
  const rol = perfil?.rol || null; /* null = aún sin cargar: se muestra todo para no romper la vista */
  const rolLabel = { admin: "Administrador", jefe: "Jefe", supervisor: "Supervisor", tecnico: "Técnico" }[rol] || null;
  const verCostos = (rol === "admin" || rol === "jefe") && !!(area && area.usaCostos); /* costos: solo admin y jefe, y si el área los usa */
  const permisos = {
    equipos: !rol || rol === "admin" || rol === "jefe", /* agregar / editar / eliminar equipos */
    ordenes: !rol || rol === "admin" || rol === "jefe", /* crear / asignar / eliminar órdenes */
    admin: rol === "admin",                             /* gestión de usuarios (a futuro) */
  };

  const muestraInstalados = !area || area.usaInstalados;
  const muestraInventario = !!(area && area.usaInventario);
  const tabs = [["tablero", "Tablero"], ["ordenes", "Órdenes"], ["calendario", "Calendario"], ["equipos", "Equipos"], ["atencion", "Registrar"], ["jornadas", "Jornadas"], ...(muestraInstalados ? [["aires", "Equipos instalados"]] : []), ...(muestraInventario ? [["inventario", "Inventario"]] : []), ["diario", "Diario"], ["analisis", "Análisis"], ...(permisos.admin ? [["usuarios", "Usuarios"], ["areas", "Áreas"]] : []), ["guia", "Guía"]];

  if (!supabase) return <PantallaMensaje titulo="Falta configurar" texto="Abre src/App.jsx y pega el Project URL y la anon key del proyecto de Supabase en las dos líneas marcadas al inicio del archivo." />;
  if (!autListo) return <PantallaMensaje titulo="MANTTA" texto="Iniciando…" />;
  if (recuperando) return <NuevaClave tema={tema} onListo={() => setRecuperando(false)} />;
  if (!usuario) return <Login />;
  if (!cargado) return <PantallaMensaje titulo="MANTTA" texto="Cargando los datos del área…" />;

  return (
    <div data-theme={tema} style={{ minHeight: "100vh", background: T.bg, fontFamily: body, color: T.ink }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap');
        :root{--c-bg:#F2F2F0;--c-panel:#FFFFFF;--c-ink:#141414;--c-inkSoft:#5C5C58;--c-line:#DAD9D4;--c-steel:#4A4A46;--c-frio:#B98600;--c-orange:#FFB800;--c-ok:#2E8B57;--c-warn:#D9A404;--c-danger:#C1272D;--c-inpbg:#FAFBFC;--c-soft:#F4F8FB;--c-soft2:#F5F7F9;--c-warnbg:#FFF7E0;--c-overlay:#141414;}
        [data-theme="oscuro"]{--c-bg:#15150F;--c-panel:#201F17;--c-ink:#F2F2EC;--c-inkSoft:#A6A59A;--c-line:#33322A;--c-steel:#A6A59A;--c-frio:#E0A72E;--c-orange:#FFB800;--c-ok:#3DAF6E;--c-warn:#E0B020;--c-danger:#E0565B;--c-inpbg:#1C1B14;--c-soft:#262318;--c-soft2:#232219;--c-warnbg:#3A3115;--c-overlay:#141414;}
        @media (prefers-color-scheme: dark){[data-theme="auto"]{--c-bg:#15150F;--c-panel:#201F17;--c-ink:#F2F2EC;--c-inkSoft:#A6A59A;--c-line:#33322A;--c-steel:#A6A59A;--c-frio:#E0A72E;--c-orange:#FFB800;--c-ok:#3DAF6E;--c-warn:#E0B020;--c-danger:#E0565B;--c-inpbg:#1C1B14;--c-soft:#262318;--c-soft2:#232219;--c-warnbg:#3A3115;--c-overlay:#141414;}}
        input:focus, select:focus { border-color: ${T.steel} !important; }\n        @media (max-width: 640px) { .logo-fmo { height: 44px !important; } .fila-alerta-ubic { display: none !important; } } @media (min-width: 641px) { .fila-alerta-ubic-movil { display: none !important; } }\n        .hdr-menu-btn, .hdr-menu-panel, .hdr-estado-movil, .tm-num, .tm-prio-movil { display: none; } .nav-tabs::-webkit-scrollbar { display: none; }\n        @media (max-width: 640px) { .app-header { padding: 10px 12px 0 !important; } .hdr-titulo { font-size: 24px !important; } .hdr-sub { display: none !important; } .hdr-logo img { width: 30px !important; height: 30px !important; } .hdr-logo { gap: 9px !important; } .hdr-ctrls { display: none !important; } .hdr-menu-btn { display: inline-flex !important; } .hdr-estado-movil { display: inline-block !important; } .hdr-menu-panel { display: flex !important; } .hdr-espacio { height: 8px !important; } .nav-tabs { flex-wrap: nowrap !important; overflow-x: auto; scrollbar-width: none; -webkit-overflow-scrolling: touch; gap: 0 !important; margin: 0 -12px; padding: 0 6px; } .nav-tabs > button { white-space: nowrap; padding: 9px 11px !important; font-size: 14px !important; flex-shrink: 0; } .tabla-movil thead { display: none; } .tabla-movil, .tabla-movil tbody { display: block; width: 100%; } .tabla-movil tr { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px 10px; padding: 10px 12px; border: 1.5px solid var(--c-line,#DAD9D4) !important; border-radius: 8px; margin-bottom: 8px; } .tabla-movil.tm-4 tr { grid-template-columns: repeat(4, minmax(0, 1fr)); } .tabla-movil.tm-2 tr { grid-template-columns: repeat(2, minmax(0, 1fr)); } .tabla-movil td { display: flex; flex-direction: column; justify-content: flex-start; padding: 0 !important; border: none !important; white-space: normal !important; min-width: 0 !important; width: auto !important; text-align: left !important; } .tabla-movil td::before { content: attr(data-label); font-size: 10px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--c-inkSoft,#6B6A64); margin-bottom: 2px; font-family: inherit; } .tabla-movil td.tm-titulo { grid-column: 1 / -1; flex-direction: row; align-items: center; justify-content: space-between; gap: 8px; font-size: 15px; } .tabla-movil td.tm-titulo::before, .tabla-movil td.tm-full::before { display: none; } .tabla-movil td.tm-full { grid-column: 1 / -1; } .tabla-movil td.tm-oculto { display: none !important; } .hist-acc { padding: 0 14px 10px !important; } .tm-num { display: inline; } .tm-prio-movil { display: inline-block; } .tabla-movil .tm-val { display: inline-block; padding-top: 8px; font-size: 15px; } }`}</style>

      <header className="app-header" style={{ background: "#0D1015", color: "#fff", padding: "16px 16px 0" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <span className="hdr-logo" style={{ display: "inline-flex", alignItems: "center", gap: 12 }}>
                <IsoMantta size={46} />
                <h1 className="hdr-titulo" style={{ fontFamily: display, fontWeight: 700, fontSize: 32, margin: 0, letterSpacing: "0.02em", textTransform: "uppercase", lineHeight: 1 }}>
                  MANTTA <span className="hdr-sub" style={{ color: T.orange }}>· Mantenimiento Preventivo</span>
                </h1>
              </span>
              <span className="hdr-ctrls" style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 12, flexWrap: "wrap", justifyContent: "flex-end" }}>
                <span style={{ display: "inline-flex", border: "1px solid #3A3A37", borderRadius: 6, overflow: "hidden" }}>
                  {[["claro", "Claro"], ["oscuro", "Oscuro"], ["auto", "Auto"]].map(([k, l]) => (
                    <button key={k} onClick={() => cambiarTema(k)}
                      style={{ background: tema === k ? T.orange : "transparent", color: tema === k ? "#141414" : "#B5B5B0", border: "none", padding: "4px 10px", fontFamily: display, fontSize: 12, letterSpacing: "0.04em", textTransform: "uppercase", cursor: "pointer" }}>
                      {l}
                    </button>
                  ))}
                </span>
                <span
                  title={enLinea ? "Conectado a la nube" : "Los registros se guardan en el dispositivo y subirán al volver la conexión"}
                  style={{ fontFamily: mono, fontSize: 11, padding: "3px 8px", borderRadius: 4,
                    background: enLinea ? "rgba(46,139,87,0.3)" : "rgba(193,39,45,0.35)",
                    color: enLinea ? "#7FD9A4" : "#F5A3A6" }}>
                  {enLinea ? (pendientes ? `En línea · subiendo ${pendientes}…` : "En línea · sincronizado") : `Sin conexión · ${pendientes} por subir`}
                </span>
                {rolLabel && (
                  <span title="Tu rol en esta cuenta" style={{ fontFamily: display, fontSize: 12, letterSpacing: "0.04em", textTransform: "uppercase", padding: "3px 9px", borderRadius: 4, background: "rgba(255,184,0,0.16)", color: T.orange, border: "1px solid rgba(255,184,0,0.4)" }}>
                    {rolLabel}
                  </span>
                )}
                <button onClick={() => setCuentaOpen(true)}
                  style={{ background: "transparent", border: "1px solid #5C5C58", color: "#B5B5B0", borderRadius: 4, padding: "3px 10px", fontFamily: display, fontSize: 13, letterSpacing: "0.04em", textTransform: "uppercase", cursor: "pointer" }}>
                  Mi cuenta
                </button>
                <button onClick={cerrarSesion}
                  style={{ background: "transparent", border: "1px solid #5C5C58", color: "#B5B5B0", borderRadius: 4, padding: "3px 10px", fontFamily: display, fontSize: 13, letterSpacing: "0.04em", textTransform: "uppercase", cursor: "pointer" }}>
                  Salir
                </button>
              </span>
              <span className="hdr-estado-movil" title={enLinea ? (pendientes ? `Subiendo ${pendientes}` : "En línea · sincronizado") : `Sin conexión · ${pendientes} por subir`}
                style={{ marginLeft: "auto", width: 10, height: 10, borderRadius: 5, background: enLinea ? (pendientes ? "#E0B020" : "#3DAF6E") : "#E0565B", boxShadow: "0 0 0 3px rgba(255,255,255,0.06)" }} />
              <button className="hdr-menu-btn" aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"} onClick={() => setMenuAbierto((v) => !v)}
                style={{ background: menuAbierto ? T.orange : "transparent", color: menuAbierto ? "#141414" : "#fff", border: "1px solid #3A3A37", borderRadius: 6, width: 38, height: 34, alignItems: "center", justifyContent: "center", fontSize: 18, lineHeight: 1, cursor: "pointer" }}>
                {menuAbierto ? "✕" : "☰"}
              </button>
            </div>
            {menuAbierto && (
              <div className="hdr-menu-panel" style={{ flexDirection: "column", gap: 12, marginTop: 12, padding: 12, border: "1px solid #2A2D33", borderRadius: 8, background: "#151820" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                  <span style={{ fontFamily: display, fontSize: 12, letterSpacing: "0.06em", textTransform: "uppercase", color: "#8C8C86" }}>Tema</span>
                  <span style={{ display: "inline-flex", border: "1px solid #3A3A37", borderRadius: 6, overflow: "hidden" }}>
                    {[["claro", "Claro"], ["oscuro", "Oscuro"], ["auto", "Auto"]].map(([k, l]) => (
                      <button key={k} onClick={() => cambiarTema(k)}
                        style={{ background: tema === k ? T.orange : "transparent", color: tema === k ? "#141414" : "#B5B5B0", border: "none", padding: "6px 12px", fontFamily: display, fontSize: 13, letterSpacing: "0.04em", textTransform: "uppercase", cursor: "pointer" }}>
                        {l}
                      </button>
                    ))}
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                  <span style={{ fontFamily: display, fontSize: 12, letterSpacing: "0.06em", textTransform: "uppercase", color: "#8C8C86" }}>Estado</span>
                  <span style={{ fontFamily: mono, fontSize: 11, padding: "3px 8px", borderRadius: 4, background: enLinea ? "rgba(46,139,87,0.3)" : "rgba(193,39,45,0.35)", color: enLinea ? "#7FD9A4" : "#F5A3A6" }}>
                    {enLinea ? (pendientes ? `En línea · subiendo ${pendientes}…` : "En línea · sincronizado") : `Sin conexión · ${pendientes} por subir`}
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", borderTop: "1px solid #2A2D33", paddingTop: 12 }}>
                  {rolLabel && (
                    <span style={{ fontFamily: display, fontSize: 12, letterSpacing: "0.04em", textTransform: "uppercase", padding: "5px 9px", borderRadius: 4, background: "rgba(255,184,0,0.16)", color: T.orange, border: "1px solid rgba(255,184,0,0.4)" }}>{rolLabel}</span>
                  )}
                  <button onClick={() => { setMenuAbierto(false); setCuentaOpen(true); }}
                    style={{ marginLeft: "auto", background: "transparent", border: "1px solid #5C5C58", color: "#E5E5E0", borderRadius: 4, padding: "6px 12px", fontFamily: display, fontSize: 13, letterSpacing: "0.04em", textTransform: "uppercase", cursor: "pointer" }}>
                    Mi cuenta
                  </button>
                  <button onClick={() => { setMenuAbierto(false); cerrarSesion(); }}
                    style={{ background: "transparent", border: "1px solid #5C5C58", color: "#E5E5E0", borderRadius: 4, padding: "6px 12px", fontFamily: display, fontSize: 13, letterSpacing: "0.04em", textTransform: "uppercase", cursor: "pointer" }}>
                    Salir
                  </button>
                </div>
              </div>
            )}
          </div>
          <div className="hdr-espacio" style={{ height: 14 }} />
          <nav className="nav-tabs" style={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
            {tabs.map(([k, lbl]) => (
              <button key={k} data-activa={tab === k ? "1" : "0"} onClick={() => { setTab(k); setMenuAbierto(false); }}
                style={{ padding: "10px 14px", background: tab === k ? T.bg : "transparent", color: tab === k ? T.ink : "#B5B5B0", border: "none", borderRadius: "8px 8px 0 0", fontFamily: display, fontWeight: 600, fontSize: 16, letterSpacing: "0.05em", textTransform: "uppercase", cursor: "pointer" }}>
                {lbl}
                {k === "tablero" && nAlertas > 0 && (
                  <span style={{ marginLeft: 6, background: T.danger, color: "#fff", borderRadius: 10, padding: "1px 7px", fontSize: 12, fontFamily: mono }}>{nAlertas}</span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <div aria-hidden="true" style={{ height: 6, background: "linear-gradient(90deg, #FFB800 0%, #D49400 45%, #8A5E0C 100%)" }} />

      {aviso && (
        <div style={{ position: "fixed", top: 12, right: 12, zIndex: 50, background: "var(--c-overlay,#141414)", color: "#fff", padding: "10px 16px", borderRadius: 6, fontFamily: mono, fontSize: 13, borderLeft: `5px solid ${T.orange}` }}>{aviso}</div>
      )}

      {qrEquipo && (() => {
        const eq = equipos.find((x) => x.id === qrEquipo.id) || qrEquipo;
        const arEq = areas.find((a) => a.id === eq.areaId) || area;
        const st = estadoEquipo(eq);
        const falta = Math.max(0, (eq.intervaloDias || 0) - st.dias);
        const ult = atenciones.filter((a) => a.equipoId === eq.id).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)))[0];
        const usaLect = !!((arEq && arEq.mide) || eq.tempMin !== "" || eq.tempMax !== "");
        const cerrar = () => setQrEquipo(null);
        const ir = (modo) => { cerrar(); irARegistrar(eq.id, modo); };
        const det = [eq.tipo, eq.gerencia, eq.ubicacion].filter((x) => x && String(x).trim()).join(" · ");
        const caja = { flex: "1 1 120px", background: T.bg, border: `1px solid ${T.line}`, borderRadius: 6, padding: "6px 10px" };
        const mini = { fontFamily: mono, fontSize: 10, color: T.inkSoft, textTransform: "uppercase", letterSpacing: "0.05em" };
        const grande = { ...btn(T.ok), width: "100%", padding: "12px 8px" };
        return (
          <div style={{ position: "fixed", inset: 0, zIndex: 95, background: "rgba(13,13,13,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={cerrar}>
            <div role="dialog" aria-label={`Equipo escaneado ${eq.nombre}`} style={{ background: T.panel, borderRadius: 10, padding: 20, maxWidth: 440, width: "100%", border: `1.5px solid ${T.orange}`, boxShadow: "0 10px 40px rgba(0,0,0,0.35)" }} onClick={(e) => e.stopPropagation()}>
              <div style={{ ...mini, color: T.orange }}>Equipo escaneado{arEq && arEq.nombre ? ` · ${arEq.nombre}` : ""}</div>
              <strong style={{ fontFamily: display, fontSize: 26, display: "block", marginTop: 2, color: T.ink }}>{eq.nombre}</strong>
              {det && <div style={{ fontSize: 13, color: T.inkSoft, marginTop: 2 }}>{det}</div>}
              {eq.estado === "retirado" && <div style={{ fontSize: 13, color: T.danger, marginTop: 6 }}>Este equipo está retirado de servicio.</div>}
              <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
                <div style={caja}><div style={mini}>Próx. preventivo</div><div style={{ fontFamily: mono, fontSize: 16, color: st.color, fontWeight: 700 }}>{falta === 0 ? "Vencido" : `${falta} día${falta === 1 ? "" : "s"}`}</div></div>
                <div style={caja}><div style={mini}>Última atención</div><div style={{ fontFamily: mono, fontSize: 13, color: T.ink }}>{ult ? `${String(ult.fecha).slice(0, 10).split("-").reverse().slice(0, 2).join("/")} · ${ult.tipo === "correctiva" ? "Corr." : "Prev."}` : "Sin registros"}</div></div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 14 }}>
                <button style={grande} onClick={() => ir("preventiva")}>+ Preventivo</button>
                <button style={{ ...grande, ...btn(T.danger), width: "100%", padding: "12px 8px" }} onClick={() => ir("correctiva")}>+ Correctivo</button>
                {usaLect && <button style={{ ...btnGhost(T.orange), width: "100%", padding: "10px 8px" }} onClick={() => ir("lectura")}>Lectura</button>}
                <button style={{ ...btnGhost(T.inkSoft), width: "100%", padding: "10px 8px", gridColumn: usaLect ? "auto" : "1 / -1" }} onClick={() => { cerrar(); irAEquipo(eq.nombre); }}>Ver ficha</button>
              </div>
              <div style={{ textAlign: "center", marginTop: 12 }}><button style={{ ...btnGhost(T.inkSoft), border: "none" }} onClick={cerrar}>Cerrar ✕</button></div>
            </div>
          </div>
        );
      })()}

      {visor && <VisorFotos key={visor.ts} lista={visor.lista} inicio={visor.i} titulo={visor.titulo} onCerrar={() => setVisor(null)} puedeBorrar={puedeBorrarFoto} onBorrar={borrarFoto} />}

      {confirmacion && (
        <div style={{ position: "fixed", inset: 0, zIndex: 99, background: "rgba(13,13,13,0.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={() => setConfirmacion(null)}>
          <div style={{ background: T.panel, borderRadius: 10, padding: 22, maxWidth: 420, width: "100%", borderTop: `6px solid ${T.orange}`, boxShadow: "0 10px 40px rgba(0,0,0,0.35)" }} onClick={(e) => e.stopPropagation()}>
            <strong style={{ fontFamily: display, fontSize: 20, textTransform: "uppercase", display: "block", marginBottom: 8 }}>Confirmar acción</strong>
            <p style={{ fontSize: 14, color: T.ink, margin: "0 0 16px", lineHeight: 1.5 }}>{confirmacion.mensaje}</p>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", flexWrap: "wrap" }}>
              <button style={btnGhost(T.inkSoft)} onClick={() => setConfirmacion(null)}>Cancelar</button>
              <button style={btn(T.danger, true)} onClick={() => { const f = confirmacion.alConfirmar; setConfirmacion(null); f(); }}>Sí, continuar</button>
            </div>
          </div>
        </div>
      )}

      {cuentaOpen && <MiCuenta email={usuario.email} rol={rolLabel} onCerrar={() => setCuentaOpen(false)} />}

      <main style={{ maxWidth: 900, margin: "0 auto", padding: "20px 16px 60px" }}>
        {hayAreas && tab !== "areas" && tab !== "usuarios" && (
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 16, background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 10, padding: "10px 14px" }}>
            <span style={{ fontFamily: display, fontWeight: 700, fontSize: 12, textTransform: "uppercase", letterSpacing: "0.05em", color: T.inkSoft }}>Área</span>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {areas.map((a) => (
                <button key={a.id} onClick={() => cambiarArea(a.id)} style={{ fontFamily: display, fontWeight: 700, fontSize: 13, textTransform: "uppercase", letterSpacing: "0.03em", padding: "7px 14px", borderRadius: 8, border: `1.5px solid ${a.id === areaActiva ? T.orange : T.line}`, background: a.id === areaActiva ? T.orange : "transparent", color: a.id === areaActiva ? "#141414" : T.inkSoft, cursor: "pointer" }}>{a.nombre}</button>
              ))}
            </div>
            {permisos.admin && <button onClick={() => setTab("areas")} style={{ marginLeft: "auto", ...btnGhost(T.inkSoft) }}>Configurar áreas</button>}
          </div>
        )}
        {tab === "tablero" && <Tablero equipos={equiposActivos} atenciones={atencionesF} lecturas={lecturasF} observaciones={observacionesF} alertasPrev={alertasPrev} alertasTemp={alertasTemp} irA={setTab} onIrEquipo={irAEquipo} onEjemplo={cargarEjemplo} onReal={cargarReal} area={area} />}
        {tab === "calendario" && <Calendario puedeLimite={rol === "admin" || rol === "jefe"} onLimite={(n) => area && area._colsCostos && actualizarArea(area.id, { limiteDia: n }, true)} equipos={equiposActivos} atenciones={atencionesF} ordenes={ordenesF} jornadas={jornadasF} area={area} onRegistrar={irARegistrar} onIrOrdenes={() => setTab("ordenes")} onVerEquipo={irAEquipo} />}
        {tab === "ordenes" && <Ordenes equipos={equiposActivos} ordenes={ordenesF} onCrear={crearOrden} onActualizar={actualizarOrden} onEliminar={eliminarOrden} puede={permisos.ordenes} />}
        {tab === "equipos" && <Equipos fotosDe={fotosDe} onVerFotos={verFotos} verCostos={verCostos} costos={costos} equipos={equiposF} atenciones={atencionesF} lecturas={lecturasF} observaciones={observacionesF} foco={focoEquipo} onAgregar={agregarEquipo} onEliminar={eliminarEquipo} onEditar={editarEquipo} onRegistrar={irARegistrar} onAgregarObs={agregarObservacion} onResolverObs={resolverObservacion} onEliminarObs={eliminarObservacion} onEliminarAtencion={eliminarAtencion} onEditarAtencion={pedirEditarAtencion} onReemplazar={reemplazarEquipo} puede={permisos.equipos} area={area} />}
        {tab === "atencion" && <Registrar fotosOK={fotosOK} fotosDe={fotosDe} onBorrarFoto={borrarFoto} puedeBorrarFoto={puedeBorrarFoto} onVerFotos={verFotos} verCostos={verCostos} costos={costos} equipos={equiposF} onAtencion={registrarAtencion} onLectura={registrarLectura} preseleccion={preseleccion} onObservacion={agregarObservacion} editar={editAtencion} onActualizar={actualizarAtencion} onCancelEdit={() => setEditAtencion(null)} area={area} />}
        {tab === "jornadas" && <Jornadas equipos={equiposF} jornadas={jornadasF} onRegistrar={registrarJornada} onEliminar={eliminarJornada} onActualizar={actualizarJornada} />}
        {tab === "aires" && <AiresMontados aires={airesF} onRegistrar={registrarAire} onEliminar={eliminarAire} onAlPlan={aireAlPlan} onActualizar={actualizarAire} />}
        {tab === "inventario" && <Inventario recursos={recursosF} onCrear={crearRecurso} onAjustar={ajustarStock} onEditar={actualizarRecurso} onEliminar={eliminarRecurso} puede={permisos.equipos} area={area} />}
        {tab === "diario" && <Diario equipos={equiposF} atenciones={atencionesF} lecturas={lecturasF} jornadas={jornadasF} aires={airesF} />}
        {tab === "analisis" && <Analisis verCostos={verCostos} costos={costos} equipos={equiposF} equiposActivos={equiposActivos} atenciones={atencionesF} lecturas={lecturasF} jornadas={jornadasF} onEliminar={eliminarAtencion} onEditar={pedirEditarAtencion} amef={amef} onAmef={guardarAmef} area={area} />}
        {tab === "usuarios" && permisos.admin && <Usuarios miembros={miembros} invitaciones={invitaciones} yoId={usuario.id} onRol={cambiarRolMiembro} onQuitar={quitarMiembro} onInvitar={invitarUsuario} onCancelar={cancelarInvitacion} onRenombrar={renombrarMiembro} />}
        {tab === "areas" && permisos.admin && <Areas areas={areas} error={areasError} onReintentar={recargarAreas} activa={areaActiva} onCrear={crearArea} onActualizar={actualizarArea} onEliminar={eliminarArea} onSeleccionar={cambiarArea} colsCostos={areas.some((x) => x._colsCostos)} />}
        {tab === "guia" && <Guia onVaciar={vaciarTodo} onReal={cargarReal} />}
      </main>
    </div>
  );
}

/* ============================================================ ACCESO */
function PantallaMensaje({ titulo, texto }) {
  return (
    <div style={{ minHeight: "100vh", background: T.bg, fontFamily: body, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap');`}</style>
      <div style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 10, padding: 28, maxWidth: 420, textAlign: "center", borderTop: `6px solid ${T.orange}` }}>
        <h1 style={{ fontFamily: display, fontSize: 26, margin: "0 0 8px", textTransform: "uppercase", color: T.ink }}>{titulo}</h1>
        <p style={{ margin: 0, color: T.inkSoft, fontSize: 14, lineHeight: 1.5 }}>{texto}</p>
      </div>
    </div>
  );
}

function Login() {
  const [modo, setModo] = useState("entrar"); /* "entrar" | "crear" */
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [clave2, setClave2] = useState("");
  const [verClave, setVerClave] = useState(false);
  const [error, setError] = useState(null);
  const [ok, setOk] = useState(null);
  const [cargando, setCargando] = useState(false);
  const crear = modo === "crear";
  const recup = modo === "recuperar";

  const cambiarModo = (m) => { setModo(m); setError(null); setOk(null); setClave(""); setClave2(""); };

  const entrar = async () => {
    if (!correo.trim() || !clave) { setError("Escribe el correo y la contraseña."); return; }
    setError(null); setOk(null); setCargando(true);
    const { error: e } = await supabase.auth.signInWithPassword({ email: correo.trim(), password: clave });
    setCargando(false);
    if (e) setError("Correo o contraseña incorrectos, o no hay conexión a internet.");
  };

  const registrar = async () => {
    const em = correo.trim().toLowerCase();
    if (!em || !clave || !clave2) { setError("Completa todos los campos."); return; }
    if (!claveValida(clave)) { setError(MSG_CLAVE); return; }
    if (clave !== clave2) { setError("Las contraseñas no coinciden."); return; }
    setError(null); setOk(null); setCargando(true);
    const { data, error: e } = await supabase.auth.signUp({ email: em, password: clave });
    setCargando(false);
    if (e) {
      if (/already registered|already exists/i.test(e.message || "")) setError("Ese correo ya tiene una cuenta. Inicia sesión.");
      else if (/should contain|password/i.test(e.message || "")) setError(MSG_CLAVE);
      else setError("No se pudo crear la cuenta. Verifica que el administrador te haya invitado con este correo e inténtalo de nuevo.");
      return;
    }
    if (data && data.session) { /* sesión abierta: la app entra sola */ return; }
    setOk("Cuenta creada. Ya puedes iniciar sesión con tu correo y contraseña. Si tu empresa pide confirmar el correo, revisa tu bandeja primero.");
    setModo("entrar"); setClave(""); setClave2("");
  };

  const recuperarClave = async () => {
    const em = correo.trim().toLowerCase();
    if (!em) { setError("Escribe tu correo."); return; }
    setError(null); setOk(null); setCargando(true);
    const { error: e } = await supabase.auth.resetPasswordForEmail(em, { redirectTo: window.location.origin });
    setCargando(false);
    if (e) { setError("No se pudo enviar el enlace. Revisa el correo e inténtalo de nuevo."); return; }
    setOk("Si ese correo tiene una cuenta, te enviamos un enlace para restablecer la contraseña. Revisa tu bandeja y la carpeta de spam.");
  };

  const enviar = () => (recup ? recuperarClave() : crear ? registrar() : entrar());

  return (
    <div style={{ minHeight: "100vh", background: T.bg, fontFamily: body, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap');`}</style>
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ background: "#0D1015", borderRadius: "10px 10px 0 0", padding: "20px 22px 16px", color: "#fff" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <IsoMantta size={40} />
            <h1 style={{ fontFamily: display, fontSize: 26, margin: 0, textTransform: "uppercase", letterSpacing: "0.02em", lineHeight: 1.05 }}>
              MANTTA <span style={{ color: T.orange }}>· Mantenimiento Preventivo</span>
            </h1>
          </div>
        </div>
        <div aria-hidden="true" style={{ height: 5, background: "linear-gradient(90deg, #FFB800 0%, #D49400 45%, #8A5E0C 100%)" }} />
        <div style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderTop: "none", borderRadius: "0 0 10px 10px", padding: 22, display: "flex", flexDirection: "column", gap: 12 }}>
          <Field label="Correo">
            <input style={inputStyle} type="email" autoComplete="username" value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder="usuario@correo.com" />
          </Field>
          {!recup && (
          <Field label="Contraseña">
            <div style={{ position: "relative" }}>
              <input
                style={{ ...inputStyle, paddingRight: 44 }}
                type={verClave ? "text" : "password"}
                autoComplete={crear ? "new-password" : "current-password"}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={clave}
                onChange={(e) => setClave(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !crear && enviar()}
              />
              <button
                type="button"
                onClick={() => setVerClave((v) => !v)}
                title={verClave ? "Ocultar contraseña" : "Mostrar contraseña"}
                aria-label={verClave ? "Ocultar contraseña" : "Mostrar contraseña"}
                style={{ position: "absolute", top: 0, right: 0, height: "100%", width: 40, display: "flex", alignItems: "center", justifyContent: "center", background: "none", border: "none", cursor: "pointer", color: T.inkSoft, padding: 0 }}
              >
                {verClave ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </Field>
          )}
          {crear && clave && <RequisitosClave clave={clave} />}
          {crear && (
            <Field label="Confirmar contraseña">
              <input style={inputStyle} type={verClave ? "text" : "password"} autoComplete="new-password" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={clave2} onChange={(e) => setClave2(e.target.value)} onKeyDown={(e) => e.key === "Enter" && enviar()} />
            </Field>
          )}
          {error && <p style={{ color: T.danger, fontSize: 13, margin: 0 }}>{error}</p>}
          {ok && <p style={{ color: T.ok, fontSize: 13, margin: 0, lineHeight: 1.5 }}>{ok}</p>}
          <button style={{ ...btn(T.orange), opacity: cargando ? 0.6 : 1 }} disabled={cargando} onClick={enviar}>
            {cargando ? (recup ? "Enviando…" : crear ? "Creando…" : "Entrando…") : (recup ? "Enviar enlace" : crear ? "Crear cuenta" : "Entrar")}
          </button>
          <div style={{ fontSize: 13, color: T.inkSoft, textAlign: "center" }}>
            {recup ? (
              <><button type="button" onClick={() => cambiarModo("entrar")} style={{ background: "none", border: "none", color: T.frio, fontFamily: body, fontSize: 13, fontWeight: 600, cursor: "pointer", padding: 0, textDecoration: "underline" }}>Volver a iniciar sesión</button></>
            ) : crear ? (
              <>¿Ya tienes cuenta? <button type="button" onClick={() => cambiarModo("entrar")} style={{ background: "none", border: "none", color: T.frio, fontFamily: body, fontSize: 13, fontWeight: 600, cursor: "pointer", padding: 0, textDecoration: "underline" }}>Inicia sesión</button></>
            ) : (
              <>¿Primera vez y te invitaron? <button type="button" onClick={() => cambiarModo("crear")} style={{ background: "none", border: "none", color: T.frio, fontFamily: body, fontSize: 13, fontWeight: 600, cursor: "pointer", padding: 0, textDecoration: "underline" }}>Crear cuenta</button></>
            )}
          </div>
          {!crear && !recup && (
            <div style={{ textAlign: "center", marginTop: -4 }}>
              <button type="button" onClick={() => cambiarModo("recuperar")} style={{ background: "none", border: "none", color: T.inkSoft, fontFamily: body, fontSize: 12.5, cursor: "pointer", padding: 0, textDecoration: "underline" }}>¿Olvidaste tu contraseña?</button>
            </div>
          )}
          <p style={{ fontSize: 12, color: T.inkSoft, margin: 0, lineHeight: 1.5 }}>
            {recup
              ? "Te enviaremos un enlace a tu correo para crear una contraseña nueva. Solo quien tenga acceso a ese correo podrá cambiarla."
              : crear
              ? "Regístrate con el mismo correo con el que te invitó el administrador. Entrarás con el rol que te asignaron."
              : "El acceso lo entrega el administrador del sistema. Tras iniciar sesión una vez, la app recuerda al usuario y puede registrar datos sin conexión: se sincronizan al volver el internet."}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================ TABLERO */
function Tablero({ equipos, atenciones, lecturas, observaciones = [], alertasPrev, alertasTemp, irA, onIrEquipo, onEjemplo, onReal, area }) {
  const uMed = area?.unidad || "°C";
  const lMed = area?.mide || "Temperatura";
  const [busqueda, setBusqueda] = useState("");
  const [busquedaDif, setBusquedaDif] = useState("");
  useEffect(() => { const t = setTimeout(() => setBusquedaDif(busqueda), 200); return () => clearTimeout(t); }, [busqueda]);
  const [abiertas, setAbiertas] = useState({});
  const [filtroAlerta, setFiltroAlerta] = useState("danger");
  const [gruposAbiertos, setGruposAbiertos] = useState({});
  if (!equipos.length)
    return (
      <div style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: "28px 24px" }}>
        <p style={{ fontFamily: display, fontSize: 26, fontWeight: 700, margin: "0 0 6px", textTransform: "uppercase", display: "flex", alignItems: "center", gap: 10 }}><IsoMantta size={34} />MANTTA · Mantenimiento Preventivo</p>
        <p style={{ color: T.inkSoft, margin: "0 0 18px", maxWidth: 620 }}>
          Sistema de gestión del mantenimiento preventivo: inventario de equipos con ficha técnica y criticidad,
          preventivos por calendario con checklist, registro de fallas y lecturas, inventario de recursos,
          e indicadores de disponibilidad. Cada área lo configura a su medida.
        </p>
        {[
          ["1", "Levanta el inventario", `En EQUIPOS registra cada ${(area?.termino || "equipo").toLowerCase()} con su área, ubicación, criticidad y frecuencia de preventivo.`],
          ["2", "Registra el trabajo del área", "En REGISTRAR anotas cada falla atendida (con su causa y técnico), cada preventivo ejecutado (con su checklist) y las lecturas."],
          ["3", "Gestiona con datos", "El TABLERO agrupa por área con su resumen de alertas y prioriza los preventivos por vencer; ANÁLISIS muestra el Pareto de causas y los indicadores de disponibilidad."],
        ].map(([n, t, d]) => (
          <div key={n} style={{ display: "flex", gap: 12, marginBottom: 12, alignItems: "flex-start" }}>
            <div style={{ width: 30, height: 30, borderRadius: 15, background: T.orange, color: "#fff", fontFamily: display, fontWeight: 700, fontSize: 17, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{n}</div>
            <div>
              <strong style={{ fontFamily: display, fontSize: 17, textTransform: "uppercase" }}>{t}</strong>
              <div style={{ fontSize: 13, color: T.inkSoft }}>{d}</div>
            </div>
          </div>
        ))}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 8 }}>
          <button style={btn(T.orange)} onClick={() => irA("equipos")}>Empezar: agregar {(area?.termino || "equipo").toLowerCase()}</button>
          <button style={btnGhost(T.steel)} onClick={onEjemplo}>Cargar datos de ejemplo (demo)</button>
        </div>
      </div>
    );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <section>
        <h2 style={h2Style}>
          Centro de alertas
          <Ayuda texto="Resúmen de todo lo que requiere acción. Los filtros separan lo URGENTE (90% o más del plazo de preventivo), lo PRÓXIMO (75–90%, para planificar), las TEMPERATURAS fuera de rango y los PENDIENTES anotados por los técnicos (tareas por hacer en un equipo). Dentro de cada filtro, todo se agrupa por área: toca un área para ver el detalle compacto y saber exactamente dónde ir." />
        </h2>
        {(() => {
          const urgentes = alertasPrev.filter((x) => x.s.nivel === "danger");
          const proximos = alertasPrev.filter((x) => x.s.nivel === "warn");
          const pendientesList = observaciones
            .filter((o) => o.estado !== "resuelta")
            .map((o) => { const e = equipos.find((eq) => eq.id === o.equipoId); return e ? { tipo: "pend", e, o } : null; })
            .filter(Boolean);
          const total = urgentes.length + proximos.length + alertasTemp.length + pendientesList.length;
          if (!total)
            return (
              <div style={{ display: "flex", background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, overflow: "hidden" }}>
                <Franja color={T.ok} />
                <p style={{ padding: 14, margin: 0, color: T.inkSoft }}>Todo al día: sin preventivos por vencer ni temperaturas fuera de rango.</p>
              </div>
            );

          const filtros = [
            ["danger", "Urgentes", urgentes.length, T.danger, "#fff"],
            ["warn", "Próximos", proximos.length, T.warn, "#141414"],
            ["temp", lMed, alertasTemp.length, T.orange, "#141414"],
            ["pend", "Pendientes", pendientesList.length, T.steel, "#fff"],
          ];
          const seleccion = filtroAlerta === "danger" ? urgentes.map((x) => ({ tipo: "prev", e: x.e, s: x.s }))
            : filtroAlerta === "warn" ? proximos.map((x) => ({ tipo: "prev", e: x.e, s: x.s }))
            : filtroAlerta === "pend" ? pendientesList
            : alertasTemp.map((x) => ({ tipo: "temp", e: x.e, l: x.l }));

          /* agrupar por área */
          const grupos = {};
          seleccion.forEach((it) => {
            const g = gerenciaDe(it.e);
            if (!grupos[g]) grupos[g] = [];
            grupos[g].push(it);
          });
          const nombres = Object.keys(grupos).sort((a, b) => grupos[b].length - grupos[a].length || a.localeCompare(b));
          const abrirPorDefecto = seleccion.length <= 8;

          return (
            <>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
                {filtros.map(([k, lbl, n, bg, fg]) => (
                  <button key={k} onClick={() => { setFiltroAlerta(k); setGruposAbiertos({}); }}
                    style={{
                      padding: "7px 14px", borderRadius: 20, cursor: "pointer", fontFamily: display, fontWeight: 700,
                      fontSize: 15, letterSpacing: "0.04em", textTransform: "uppercase",
                      background: filtroAlerta === k ? bg : "transparent", color: filtroAlerta === k ? fg : T.inkSoft,
                      border: `2px solid ${n > 0 ? bg : T.line}`, opacity: n > 0 || filtroAlerta === k ? 1 : 0.55,
                    }}>
                    {lbl} · {n}
                  </button>
                ))}
              </div>

              {!seleccion.length ? (
                <p style={{ color: T.inkSoft, fontSize: 13.5, margin: "4px 0 0" }}>Sin alertas en esta categoría. ✓</p>
              ) : (
                nombres.map((g) => {
                  const abierto = gruposAbiertos[g] != null ? gruposAbiertos[g] : abrirPorDefecto;
                  return (
                    <div key={g} style={{ marginBottom: 6, border: `1.5px solid ${T.line}`, borderRadius: 8, background: T.panel, overflow: "hidden" }}>
                      <button onClick={() => setGruposAbiertos({ ...gruposAbiertos, [g]: !abierto })}
                        style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", background: "transparent", border: "none", cursor: "pointer", textAlign: "left", fontFamily: body }}>
                        <span style={{ fontFamily: mono, fontSize: 13, color: T.inkSoft, width: 14, flexShrink: 0 }}>{abierto ? "▼" : "▶"}</span>
                        <strong style={{ fontFamily: display, fontSize: 16.5, textTransform: "uppercase", color: T.ink, flex: 1 }}>{g}</strong>
                        <span style={{ fontFamily: mono, fontSize: 12, fontWeight: 700, color: "#fff", background: filtroAlerta === "warn" ? T.warn : filtroAlerta === "temp" ? T.orange : filtroAlerta === "pend" ? T.steel : T.danger, borderRadius: 10, padding: "1px 9px", ...(filtroAlerta === "warn" || filtroAlerta === "temp" ? { color: "#141414" } : {}) }}>{grupos[g].length}</span>
                      </button>
                      {abierto && (
                        <div style={{ borderTop: `1px solid ${T.line}` }}>
                          {grupos[g].map((it, idx) => (
                            <div key={it.tipo === "pend" ? it.o.id : `${it.e.id}-${idx}`} className="fila-alerta" onClick={() => onIrEquipo && onIrEquipo(it.e.nombre)} title={`Ir a ${it.e.nombre}`} style={{ padding: "8px 12px", borderBottom: `1px solid ${T.bg}`, fontSize: 13, cursor: "pointer" }}>
                              <div className="fila-alerta-top" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <span aria-hidden="true" style={{ width: 9, height: 9, borderRadius: 5, background: it.tipo === "temp" ? T.orange : it.tipo === "pend" ? T.steel : it.s.color, flexShrink: 0 }} />
                                <strong style={{ fontFamily: mono, fontSize: 12.5, whiteSpace: "nowrap" }}>{it.e.nombre}</strong>
                                <CritBadge c={it.e.criticidad} />
                                <span className="fila-alerta-ubic" style={{ color: T.inkSoft, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{it.e.ubicacion}</span>
                                {it.tipo === "prev" && (
                                  <span style={{ fontFamily: mono, fontSize: 12.5, fontWeight: 700, color: it.s.color, whiteSpace: "nowrap", flexShrink: 0 }}>
                                    {it.s.dias}/{it.e.intervaloDias} d · {(it.s.uso * 100).toFixed(0)}%
                                  </span>
                                )}
                                {it.tipo === "temp" && (
                                  <span style={{ fontFamily: mono, fontSize: 12.5, fontWeight: 700, color: T.danger, whiteSpace: "nowrap", flexShrink: 0 }}>
                                    {fmt(+it.l.valor)} {uMed}
                                  </span>
                                )}
                              </div>
                              {it.tipo === "pend" ? (
                                <div style={{ paddingLeft: 17, marginTop: 3, fontSize: 13, color: T.ink }}>
                                  <span style={{ fontFamily: mono, fontSize: 10.5, fontWeight: 700, color: "#141414", background: T.warn, borderRadius: 6, padding: "1px 6px", marginRight: 6, textTransform: "uppercase", letterSpacing: "0.04em" }}>Pendiente</span>
                                  {it.o.texto}
                                </div>
                              ) : (
                                <div className="fila-alerta-ubic-movil" style={{ color: T.inkSoft, fontSize: 12, paddingLeft: 17, marginTop: 2 }}>
                                  {it.e.ubicacion}{it.tipo === "temp" ? ` · rango ${it.e.tempMin !== "" && it.e.tempMin != null ? it.e.tempMin : "—"} a ${it.e.tempMax !== "" && it.e.tempMax != null ? it.e.tempMax : "—"} ${uMed}` : ""}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
              <p style={{ fontSize: 12, color: T.inkSoft, margin: "8px 0 0" }}>
                Las áreas se ordenan por cantidad de alertas. Dentro de cada filtro, los equipos criticidad A tienen prioridad de atención.
              </p>
            </>
          );
        })()}
      </section>

      <section>
        <h2 style={h2Style}>
          Equipos por área / gerencia
          <Ayuda texto="Los equipos se agrupan por el área o gerencia donde están instalados. Toca un área para desplegar o esconder sus equipos. El resumen de cada área muestra cuántos equipos tiene y cuántas alertas de preventivo o de temperatura acumula — así se ubica de un vistazo dónde hay que actuar." />
        </h2>
        <input
          style={{ ...inputStyle, maxWidth: 380, marginBottom: 12 }}
          placeholder="Buscar área, gerencia o equipo…"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        {(() => {
          const q = busquedaDif.trim().toLowerCase();
          const grupos = {};
          equipos.forEach((e) => {
            const g = gerenciaDe(e);
            if (!grupos[g]) grupos[g] = [];
            grupos[g].push(e);
          });
          const nombresArea = Object.keys(grupos).sort((a, b) => a.localeCompare(b));
          const visibles = nombresArea.filter((g) => {
            if (!q) return true;
            if (g.toLowerCase().includes(q)) return true;
            return grupos[g].some((e) => (e.nombre + " " + e.ubicacion + " " + e.tipo).toLowerCase().includes(q));
          });
          if (!visibles.length)
            return <p style={{ color: T.inkSoft }}>Ninguna área ni equipo coincide con “{busqueda}”.</p>;
          return visibles.map((g) => {
            const lista = grupos[g].filter((e) => !q || g.toLowerCase().includes(q) || (e.nombre + " " + e.ubicacion + " " + e.tipo).toLowerCase().includes(q));
            const nRojo = grupos[g].filter((e) => estadoEquipo(e).nivel === "danger").length;
            const nAmar = grupos[g].filter((e) => estadoEquipo(e).nivel === "warn").length;
            const nTemp = grupos[g].filter((e) => {
              const ls = lecturas.filter((l) => l.equipoId === e.id);
              return ls.length && ls[0].fuera;
            }).length;
            const nPend = observaciones.filter((o) => o.estado !== "resuelta" && grupos[g].some((e) => e.id === o.equipoId)).length;
            const abierta = q ? true : !!abiertas[g];
            return (
              <div key={g} style={{ marginBottom: 10, border: `1.5px solid ${T.line}`, borderRadius: 8, background: T.panel, overflow: "hidden" }}>
                <button
                  onClick={() => setAbiertas({ ...abiertas, [g]: !abiertas[g] })}
                  style={{ width: "100%", display: "flex", flexWrap: "wrap", rowGap: 6, alignItems: "center", gap: 10, padding: "12px 14px", background: nRojo + nTemp > 0 ? "rgba(193,39,45,0.05)" : nAmar > 0 ? "rgba(217,164,4,0.06)" : nPend > 0 ? "rgba(74,74,70,0.07)" : T.panel, border: "none", cursor: "pointer", textAlign: "left", fontFamily: body }}
                >
                  <span style={{ fontFamily: mono, fontSize: 15, color: T.steel, width: 16, flexShrink: 0 }}>{abierta ? "▼" : "▶"}</span>
                  <strong style={{ fontFamily: display, fontSize: 19, textTransform: "uppercase", color: T.ink, flex: "1 1 150px", minWidth: 0 }}>{g}</strong>
                  <span style={{ marginLeft: "auto", display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", justifyContent: "flex-end" }}>
                    <span style={{ fontFamily: mono, fontSize: 12, color: T.inkSoft }}>{grupos[g].length} equipo{grupos[g].length === 1 ? "" : "s"}</span>
                    {nRojo > 0 && <span style={{ fontFamily: mono, fontSize: 12, fontWeight: 700, color: "#fff", background: T.danger, borderRadius: 10, padding: "1px 8px" }}>{nRojo} urgente{nRojo === 1 ? "" : "s"}</span>}
                    {nAmar > 0 && <span style={{ fontFamily: mono, fontSize: 12, fontWeight: 700, color: T.ink, background: T.warn, borderRadius: 10, padding: "1px 8px" }}>{nAmar} próximo{nAmar === 1 ? "" : "s"}</span>}
                    {nTemp > 0 && <span style={{ fontFamily: mono, fontSize: 12, fontWeight: 700, color: "#141414", background: T.orange, borderRadius: 10, padding: "1px 8px" }}>{nTemp} temp</span>}
                    {nPend > 0 && <span style={{ fontFamily: mono, fontSize: 12, fontWeight: 700, color: "#fff", background: T.steel, borderRadius: 10, padding: "1px 8px" }}>{nPend} pend.</span>}
                    {nRojo + nAmar + nTemp === 0 && <span style={{ fontFamily: mono, fontSize: 12, fontWeight: 700, color: T.ok }}>al día</span>}
                  </span>
                </button>
                {abierta && (
                  <div style={{ padding: "4px 12px 12px", display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", borderTop: `1px solid ${T.line}` }}>
                    {lista.map((e) => {
                      const s = estadoEquipo(e);
                      const ind = indicadoresEquipo(e, atenciones, lecturas);
                      const lect = ind.ultLectura;
                      return (
                        <div key={e.id} style={{ display: "flex", background: "var(--c-inpbg,#FAFBFC)", border: `1.5px solid ${T.line}`, borderRadius: 8, overflow: "hidden", marginTop: 8 }}>
                          <Franja color={s.color} />
                          <div style={{ padding: "12px 14px", flex: 1 }}>
                            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                              <strong style={{ fontFamily: display, fontSize: 18, textTransform: "uppercase" }}>{e.nombre}</strong>
                              <CritBadge c={e.criticidad} />
                            </div>
                            <div style={{ fontSize: 12, color: T.inkSoft }}>{e.tipo} · {e.ubicacion}</div>
                            {(() => { const np = observaciones.filter((o) => o.equipoId === e.id && o.estado !== "resuelta").length; return np > 0 ? <div style={{ marginTop: 4, fontFamily: mono, fontSize: 11.5, fontWeight: 700, color: "#141414", background: T.warn, borderRadius: 10, padding: "1px 8px", display: "inline-block" }}>{np} pendiente{np === 1 ? "" : "s"}</div> : null; })()}
                            <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, fontFamily: mono, fontSize: 13 }}>
                              <Dato etiqueta="Disp. 90d" valor={pct(ind.disp90)} color={colorDisp(ind.disp90)} />
                              <Dato etiqueta="Fallas 90d" valor={`${ind.fallas90}`} color={ind.fallas90 > 2 ? T.danger : T.ink} />
                              <Dato etiqueta="Próx. prev." valor={`${Math.max(0, e.intervaloDias - s.dias)} d`} color={s.color} />
                              <Dato etiqueta="TMFS" valor={ind.mtfs != null ? fmt(ind.mtfs) + " h" : "—"} />
                              <Dato etiqueta="Gas total" valor={ind.gasTotal > 0 ? fmt(ind.gasTotal, 2) + " kg" : "—"} color={ind.gasTotal > 2 ? T.warn : T.ink} />
                              <Dato etiqueta={`Últ. ${lMedCorta.toLowerCase()}`} valor={lect ? fmt(+lect.valor) + " " + uMed : "—"} color={lect ? (lect.fuera ? T.danger : T.ok) : T.inkSoft} />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          });
        })()}
        <p style={{ fontSize: 12, color: T.inkSoft, marginTop: 10 }}>
          Criticidad: A = afecta operaciones o áreas sensibles · B = afecta confort de áreas de trabajo · C = respaldo disponible o impacto menor.
        </p>
      </section>
    </div>
  );
}

/* ============================================================ EQUIPOS */
/* campos de la ficha técnica — compartidos por "nuevo equipo" y "editar" */
function FichaCampos({ f, set, gerenciasExistentes, idLista, area }) {
  const uMed = area?.unidad || "°C";
  const lMed = area?.mide || "Temperatura";
  const usaRef = !area || area.usaRefrigerante;
  const tiposFicha = (area && area.tipos && area.tipos.length) ? area.tipos : TIPOS_EQUIPO;
  return (
    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 8 }}>
      <Field label="Código / nombre" ayuda="Identificador del equipo. Si la empresa maneja códigos de activo, úsalo (ej: AA-EDF2-014).">
        <input style={inputStyle} value={f.nombre} onChange={set("nombre")} placeholder="AA-EDF2-014" />
      </Field>
      <Field label="Tipo">
        <select style={inputStyle} value={f.tipo} onChange={set("tipo")}>{(f.tipo && !tiposFicha.includes(f.tipo) ? [f.tipo, ...tiposFicha] : tiposFicha).map((t) => <option key={t}>{t}</option>)}</select>
      </Field>
      <Field label="Área / Gerencia" ayuda="La gerencia, área o sector de la empresa donde está el equipo. El tablero agrupa los equipos por este campo. Escribe el nombre o elige uno ya usado en la lista para mantener los nombres uniformes.">
        <>
          <input style={inputStyle} list={idLista} value={f.gerencia} onChange={set("gerencia")} placeholder="Edif. Administrativo Sede" />
          <datalist id={idLista}>
            {gerenciasExistentes.map((g) => <option key={g} value={g} />)}
          </datalist>
        </>
      </Field>
      <Field label="Ubicación específica" ayuda="El punto exacto dentro del área: piso, sala, nave. Permite que el técnico encuentre el equipo sin preguntar.">
        <input style={inputStyle} value={f.ubicacion} onChange={set("ubicacion")} placeholder="Piso 2 · oficina de planificación" />
      </Field>
      <Field label="Marca / modelo (opcional)">
        <input style={inputStyle} value={f.marcaModelo} onChange={set("marcaModelo")} placeholder={usaRef ? "Carrier 38QRF24" : "Marca y modelo"} />
      </Field>
      <Field label="Serial (opcional)" ayuda="Número de serie de fábrica que aparece en la placa del equipo. Útil para garantías y pedidos de repuestos. No todos los equipos lo tienen registrado — se puede completar después al visitarlos.">
        <input style={inputStyle} value={f.serial} onChange={set("serial")} placeholder="5804K05926" />
      </Field>
      {usaRef && (
        <Field label="Refrigerante" ayuda="Tipo de gas que usa el equipo. Permite saber qué comprar, controlar el consumo y planificar la transición de gases descontinuados como el R-22.">
          <select style={inputStyle} value={f.refrigerante} onChange={set("refrigerante")}>{REFRIGERANTES.map((r) => <option key={r}>{r}</option>)}</select>
        </Field>
      )}
      <Field label="Año instalación (opcional)" ayuda="Permite calcular la edad del equipo. Un equipo viejo con fallas repetidas es un candidato documentado a reemplazo.">
        <input style={inputStyle} type="number" min="1960" max="2030" value={f.anio} onChange={set("anio")} placeholder="2015" />
      </Field>
      <Field label="Capacidad (opcional)">
        <input style={inputStyle} value={f.capacidad} onChange={set("capacidad")} placeholder={usaRef ? "24.000 BTU" : "Ej: 5 HP, 200 L/min"} />
      </Field>
      <Field label="Criticidad" ayuda="A: su falla detiene la operación o afecta áreas sensibles. B: afecta el rendimiento o la comodidad. C: hay respaldo o el impacto es menor.">
        <select style={inputStyle} value={f.criticidad} onChange={set("criticidad")}>{CRITICIDAD.map((c) => <option key={c}>{c}</option>)}</select>
      </Field>
      <Field label="Preventivo cada (días)" ayuda="Frecuencia del preventivo en días calendario. Referencia: 90 días para equipos de uso normal; 30 a 60 para los críticos.">
        <input style={inputStyle} type="number" min="1" value={f.intervaloDias} onChange={set("intervaloDias")} />
      </Field>
      <Field label="Último preventivo">
        <input style={inputStyle} type="date" value={f.ultimoPrev} onChange={set("ultimoPrev")} />
      </Field>
      <Field label={`${lMed} objetivo mín (${uMed})`} ayuda="Rango esperado del equipo (opcional). Si una lectura sale del rango, el tablero lo alerta.">
        <input style={inputStyle} type="number" step="0.5" value={f.tempMin} onChange={set("tempMin")} placeholder="2" />
      </Field>
      <Field label={`${lMed} objetivo máx (${uMed})`}>
        <input style={inputStyle} type="number" step="0.5" value={f.tempMax} onChange={set("tempMax")} placeholder="6" />
      </Field>
    </div>
  );
}

function Equipos({ fotosDe = () => [], onVerFotos = () => {}, verCostos = false, costos = {}, equipos, atenciones, lecturas, observaciones = [], foco, onAgregar, onEliminar, onEditar, onRegistrar, onAgregarObs, onResolverObs, onEliminarObs, onEliminarAtencion, onEditarAtencion, onReemplazar, puede = true, area }) {
  const vacio = { nombre: "", tipo: TIPOS_EQUIPO[0], gerencia: "", ubicacion: "", marcaModelo: "", serial: "", refrigerante: REFRIGERANTES[0], anio: "", capacidad: "", criticidad: "B", intervaloDias: "90", ultimoPrev: hoy(), tempMin: "", tempMax: "" };
  const uMed = area?.unidad || "°C";
  const lMedCorta = area?.mide || "Temp.";
  const [f, setF] = useState(vacio);
  const [busqueda, setBusqueda] = useState("");
  const [busquedaDif, setBusquedaDif] = useState("");
  useEffect(() => { const t = setTimeout(() => setBusquedaDif(busqueda), 200); return () => clearTimeout(t); }, [busqueda]);
  const [abiertas, setAbiertas] = useState({});
  const [editando, setEditando] = useState(null);
  const [reemplazando, setReemplazando] = useState(null);
  const [verRetirados, setVerRetirados] = useState(false);
  const [fe, setFe] = useState(vacio);
  const [histAbierto, setHistAbierto] = useState({});
  useEffect(() => { if (foco && foco.codigo) { setBusqueda(foco.codigo); if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" }); } }, [foco]);
  const [obsAbierto, setObsAbierto] = useState({});
  const [masAbierto, setMasAbierto] = useState({});
  const [qrPanel, setQrPanel] = useState(false);
  const [qrTam, setQrTam] = useState("grande");
  const [qrImprimiendo, setQrImprimiendo] = useState(false);
  const imprimirQR = async (lista, tam) => {
    setQrImprimiendo(true);
    try { await imprimirEtiquetasQR(lista, area && area.nombre, tam); } catch (err) { alert(err.message); }
    setQrImprimiendo(false);
  };
  const usaRefEq = !area || area.usaRefrigerante;
  const [obsTexto, setObsTexto] = useState({});
  const [obsAutor, setObsAutor] = useState({});
  const [verResueltas, setVerResueltas] = useState({});
  const gerenciasExistentes = [...new Set(equipos.map(gerenciaDe))].sort();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const setE = (k) => (e) => setFe({ ...fe, [k]: e.target.value });

  const valida = (x) => x.nombre.trim() && x.gerencia.trim() && x.ubicacion.trim() && +x.intervaloDias > 0;
  const limpiar = (x) => ({ ...x, nombre: x.nombre.trim(), gerencia: x.gerencia.trim(), ubicacion: x.ubicacion.trim(), marcaModelo: x.marcaModelo.trim(), serial: x.serial.trim(), capacidad: x.capacidad.trim(), intervaloDias: +x.intervaloDias });

  const agregar = () => {
    if (!valida(f)) return;
    onAgregar(limpiar(f));
    setF({ ...f, nombre: "", ubicacion: "", marcaModelo: "", serial: "", capacidad: "", anio: "", tempMin: "", tempMax: "" });
  };
  const abrirEdicion = (e) => {
    setFe({
      nombre: e.nombre || "", tipo: e.tipo || TIPOS_EQUIPO[0], gerencia: gerenciaDe(e), ubicacion: e.ubicacion || "",
      marcaModelo: e.marcaModelo || "", serial: e.serial || "", refrigerante: e.refrigerante || REFRIGERANTES[0],
      anio: e.anio == null ? "" : String(e.anio), capacidad: e.capacidad || "", criticidad: e.criticidad || "B",
      intervaloDias: String(e.intervaloDias || 90), ultimoPrev: e.ultimoPrev || hoy(),
      tempMin: e.tempMin == null ? "" : String(e.tempMin), tempMax: e.tempMax == null ? "" : String(e.tempMax),
    });
    setEditando(e.id);
  };
  const guardarEdicion = () => {
    if (!valida(fe)) return;
    onEditar({ ...limpiar(fe), id: editando });
    setEditando(null);
  };
  const abrirReemplazo = (e) => {
    setFe({
      nombre: "", tipo: e.tipo || TIPOS_EQUIPO[0], gerencia: gerenciaDe(e), ubicacion: e.ubicacion || "",
      marcaModelo: e.marcaModelo || "", serial: "", refrigerante: e.refrigerante || REFRIGERANTES[0],
      anio: String(new Date().getFullYear()), capacidad: e.capacidad || "", criticidad: e.criticidad || "B",
      intervaloDias: String(e.intervaloDias || 90), ultimoPrev: hoy(),
      tempMin: e.tempMin == null ? "" : String(e.tempMin), tempMax: e.tempMax == null ? "" : String(e.tempMax),
    });
    setReemplazando(e.id);
  };
  const guardarReemplazo = () => {
    if (!valida(fe)) return;
    onReemplazar(reemplazando, limpiar(fe));
    setReemplazando(null);
  };

  const edad = (anio) => {
    const a = +anio;
    return a > 1950 ? new Date().getFullYear() - a : null;
  };
  const fmtF = (s) => (s ? String(s).slice(0, 10).split("-").reverse().join("/") : "—");

  /* agrupación por área con buscador (mismo criterio del Tablero) */
  const q = busquedaDif.trim().toLowerCase();
  const coincide = (e) => (e.nombre + " " + e.ubicacion + " " + e.tipo + " " + (e.serial || "") + " " + (e.marcaModelo || "")).toLowerCase().includes(q);
  const grupos = {};
  equipos.filter((e) => e.estado !== "retirado").forEach((e) => { const g = gerenciaDe(e); (grupos[g] = grupos[g] || []).push(e); });
  const retirados = equipos.filter((e) => e.estado === "retirado");
  const nombresArea = Object.keys(grupos).sort((a, b) => a.localeCompare(b));
  const visibles = nombresArea.filter((g) => !q || g.toLowerCase().includes(q) || grupos[g].some(coincide));
  const enArea = (g) => grupos[g].filter((e) => !q || g.toLowerCase().includes(q) || coincide(e));
  const totalVisibles = visibles.reduce((n, g) => n + enArea(g).length, 0);
  const todasAbiertas = Object.fromEntries(nombresArea.map((g) => [g, true]));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {puede && (
        <section style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: 16 }}>
          <h2 style={h2Style}>Nuevo equipo · ficha técnica</h2>
          <FichaCampos f={f} set={set} gerenciasExistentes={gerenciasExistentes} idLista="lista-gerencias" area={area} />
          <button style={{ ...btn(T.orange), marginTop: 12 }} onClick={agregar}>Agregar equipo</button>
        </section>
      )}

      <section style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: 16 }}>
        <h2 style={h2Style}>
          Inventario por área
          <Ayuda texto="Todos los equipos agrupados por su área o gerencia, igual que en el Tablero. Toca un área para desplegarla. En cada equipo puedes EDITAR su ficha técnica, registrar un CORRECTIVO o un PREVENTIVO (te lleva a Registrar con el equipo ya seleccionado y su checklist listo) y ver su HISTORIAL de atenciones. Así el control de cada equipo queda en un solo lugar." />
        </h2>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginTop: 8 }}>
          <input
            style={{ ...inputStyle, flex: 1, minWidth: 220 }}
            placeholder="Buscar por área, código, ubicación, serial, marca…"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
          <button style={btnGhost(T.inkSoft)} onClick={() => setAbiertas(todasAbiertas)}>Desplegar todo</button>
          <button style={btnGhost(T.inkSoft)} onClick={() => setAbiertas({})}>Contraer todo</button>
          <button style={btn(T.orange)} aria-expanded={qrPanel} onClick={() => setQrPanel((v) => !v)}>Etiquetas QR</button>
        </div>
        {qrPanel && (() => {
          const listaQR = visibles.flatMap((g) => enArea(g));
          return (
            <div style={{ marginTop: 10, padding: 12, border: `1.5px dashed ${T.orange}`, borderRadius: 6, display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: 13, color: T.ink, flex: "1 1 220px" }}>
                Imprime una etiqueta por equipo {q ? "del filtro actual" : "del área"} ({listaQR.length}). Al escanearla con la cámara del celular se abre ese equipo en Mantta.
              </span>
              <div role="group" aria-label="Tamaño de etiqueta" style={{ display: "flex", gap: 6 }}>
                {[["grande", "Grande (2 por fila)"], ["pequena", "Pequeña (4 por fila)"]].map(([k, l]) => (
                  <button key={k} style={qrTam === k ? btn(T.steel) : btnGhost(T.steel)} aria-pressed={qrTam === k} onClick={() => setQrTam(k)}>{l}</button>
                ))}
              </div>
              <button style={btn(T.orange)} disabled={qrImprimiendo || !listaQR.length} onClick={() => imprimirQR(listaQR, qrTam)}>{qrImprimiendo ? "Generando…" : `Imprimir ${listaQR.length}`}</button>
            </div>
          );
        })()}
        <p style={{ fontFamily: mono, fontSize: 12, color: T.inkSoft, margin: "8px 0 0" }}>
          {totalVisibles} equipo{totalVisibles === 1 ? "" : "s"} en {visibles.length} área{visibles.length === 1 ? "" : "s"}{q ? ` que coinciden con “${busqueda}”` : ""}
        </p>
      </section>

      {!equipos.length && <p style={{ color: T.inkSoft }}>Aún no hay equipos. Registra el primero arriba o carga el inventario desde el Tablero.</p>}
      {equipos.length > 0 && !visibles.length && <p style={{ color: T.inkSoft }}>Ninguna área ni equipo coincide con “{busqueda}”.</p>}

      {visibles.map((g) => {
        const lista = enArea(g);
        const nRojo = grupos[g].filter((e) => estadoEquipo(e).nivel === "danger").length;
        const nAmar = grupos[g].filter((e) => estadoEquipo(e).nivel === "warn").length;
        const abierta = q ? true : !!abiertas[g];
        return (
          <div key={g} style={{ border: `1.5px solid ${T.line}`, borderRadius: 8, background: T.panel, overflow: "hidden" }}>
            <button
              onClick={() => setAbiertas({ ...abiertas, [g]: !abiertas[g] })}
              style={{ width: "100%", display: "flex", flexWrap: "wrap", rowGap: 6, alignItems: "center", gap: 10, padding: "12px 14px", background: nRojo > 0 ? "rgba(193,39,45,0.05)" : nAmar > 0 ? "rgba(217,164,4,0.06)" : T.panel, border: "none", cursor: "pointer", textAlign: "left", fontFamily: body }}
            >
              <span style={{ fontFamily: mono, fontSize: 15, color: T.steel, width: 16, flexShrink: 0 }}>{abierta ? "▼" : "▶"}</span>
              <strong style={{ fontFamily: display, fontSize: 19, textTransform: "uppercase", color: T.ink, flex: "1 1 150px", minWidth: 0 }}>{g}</strong>
              <span style={{ marginLeft: "auto", display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", justifyContent: "flex-end" }}>
                <span style={{ fontFamily: mono, fontSize: 12, color: T.inkSoft }}>{grupos[g].length} equipo{grupos[g].length === 1 ? "" : "s"}</span>
                {nRojo > 0 && <span style={{ fontFamily: mono, fontSize: 12, fontWeight: 700, color: "#fff", background: T.danger, borderRadius: 10, padding: "1px 8px" }}>{nRojo} urgente{nRojo === 1 ? "" : "s"}</span>}
                {nAmar > 0 && <span style={{ fontFamily: mono, fontSize: 12, fontWeight: 700, color: T.ink, background: T.warn, borderRadius: 10, padding: "1px 8px" }}>{nAmar} próximo{nAmar === 1 ? "" : "s"}</span>}
                {nRojo + nAmar === 0 && <span style={{ fontFamily: mono, fontSize: 12, fontWeight: 700, color: T.ok }}>al día</span>}
              </span>
            </button>

            {abierta && (
              <div style={{ padding: "4px 12px 12px", display: "flex", flexDirection: "column", gap: 10, borderTop: `1px solid ${T.line}` }}>
                {lista.map((e) => {
                  const s = estadoEquipo(e);
                  const ind = indicadoresEquipo(e, atenciones, lecturas);
                  const ed = edad(e.anio);
                  const hist = atenciones.filter((a) => a.equipoId === e.id).slice().sort((a, b) => String(b.fecha || "").localeCompare(String(a.fecha || "")));
                  const presiones = hist.filter((a) => a.presion > 0).slice().sort((a, b) => String(a.fecha || "").localeCompare(String(b.fecha || "")));
                  const pend = observaciones.filter((o) => o.equipoId === e.id && o.estado !== "resuelta");
                  const resueltas = observaciones.filter((o) => o.equipoId === e.id && o.estado === "resuelta");
                  const verObs = !!obsAbierto[e.id];
                  const agregarNota = () => {
                    const t = (obsTexto[e.id] || "").trim();
                    if (!t) return;
                    onAgregarObs({ equipoId: e.id, texto: t, autor: (obsAutor[e.id] || "").trim(), origen: "manual" });
                    setObsTexto({ ...obsTexto, [e.id]: "" });
                  };
                  const nPrev = hist.filter((a) => a.tipo === "preventiva").length;
                  const nFallas = hist.length - nPrev;
                  const verHist = !!histAbierto[e.id];
                  return (
                    <div key={e.id} style={{ display: "flex", background: "var(--c-inpbg,#FAFBFC)", border: `1.5px solid ${T.line}`, borderRadius: 8, overflow: "hidden", marginTop: 8 }}>
                      <Franja color={s.color} />
                      <div style={{ padding: 14, flex: 1 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
                          <span style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                            <strong style={{ fontFamily: display, fontSize: 20, textTransform: "uppercase" }}>{e.nombre}</strong>
                            <CritBadge c={e.criticidad} />
                          </span>
                          <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                            {pend.length > 0 && <span style={{ fontFamily: mono, fontSize: 12, fontWeight: 700, color: "#141414", background: T.warn, borderRadius: 10, padding: "1px 9px" }}>{pend.length} pendiente{pend.length === 1 ? "" : "s"}</span>}
                            <span style={{ fontFamily: mono, fontSize: 13, fontWeight: 600, color: s.color }}>{s.etiqueta}</span>
                          </span>
                        </div>
                        <div style={{ fontFamily: mono, fontSize: 13, color: T.inkSoft, margin: "4px 0 2px" }}>
                          {e.tipo}{e.marcaModelo ? ` · ${e.marcaModelo}` : ""}{e.capacidad ? ` · ${e.capacidad}` : ""} · {e.ubicacion}
                        </div>
                        <div style={{ fontFamily: mono, fontSize: 13, color: T.inkSoft }}>
                          {[usaRefEq && e.refrigerante ? `Gas: ${e.refrigerante}` : "", e.serial ? `S/N ${e.serial}` : "", ed != null ? `${ed} años de servicio` : ""].filter(Boolean).join(" · ")}
                        </div>

                        <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: 8, fontFamily: mono, fontSize: 13 }}>
                          <Dato etiqueta="Último prev." valor={fmtF(e.ultimoPrev)} />
                          <Dato etiqueta="Próx. prev." valor={`${Math.max(0, e.intervaloDias - s.dias)} d`} color={s.color} />
                          <Dato etiqueta="Preventivos" valor={`${nPrev}`} color={nPrev > 0 ? T.ok : T.inkSoft} />
                          <Dato etiqueta="Fallas" valor={`${nFallas}`} color={nFallas > 2 ? T.danger : nFallas > 0 ? T.warn : T.inkSoft} />
                          <Dato etiqueta="Disp. 90d" valor={pct(ind.disp90)} color={colorDisp(ind.disp90)} />
                        </div>

                        <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
                          <button style={btnGhost(T.ok)} onClick={() => onRegistrar(e.id, "preventiva")}>+ Preventivo</button>
                          <button style={btnGhost(T.danger)} onClick={() => onRegistrar(e.id, "correctiva")}>+ Correctivo</button>
                          <button style={btnGhost(T.inkSoft)} onClick={() => setHistAbierto({ ...histAbierto, [e.id]: !verHist })}>
                            {verHist ? "Ocultar historial" : `Historial (${hist.length})`}
                          </button>
                          {(pend.length > 0 || verObs) && (
                            <button style={{ ...btnGhost(T.warn) }} onClick={() => setObsAbierto({ ...obsAbierto, [e.id]: !verObs })}>
                              {verObs ? "Ocultar pendientes" : `Pendientes (${pend.length})`}
                            </button>
                          )}
                          <button style={btnGhost(T.steel)} aria-expanded={!!masAbierto[e.id]} onClick={() => setMasAbierto({ ...masAbierto, [e.id]: !masAbierto[e.id] })}>
                            {masAbierto[e.id] ? "Menos ▴" : "Más ▾"}
                          </button>
                        </div>
                        {masAbierto[e.id] && (
                          <div style={{ marginTop: 8, paddingTop: 8, borderTop: `1px dashed ${T.line}`, display: "flex", gap: 8, flexWrap: "wrap" }}>
                            {puede && <button style={btnGhost(T.steel)} onClick={() => abrirEdicion(e)}>Editar</button>}
                            <button style={btnGhost(T.orange)} disabled={qrImprimiendo} onClick={() => imprimirQR([e], "grande")}>Etiqueta QR</button>
                            {puede && onReemplazar && <button style={btnGhost(T.frio)} onClick={() => abrirReemplazo(e)}>Reemplazar</button>}
                            {!pend.length && !verObs && <button style={btnGhost(T.inkSoft)} onClick={() => setObsAbierto({ ...obsAbierto, [e.id]: true })}>Anotar pendiente</button>}
                            {puede && <button style={btnGhost(T.danger)} onClick={() => onEliminar(e.id)}>Eliminar</button>}
                          </div>
                        )}

                        {verObs && (
                          <div style={{ marginTop: 10, borderTop: `1px solid ${T.line}`, paddingTop: 8 }}>
                            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "flex-start" }}>
                              <input style={{ ...inputStyle, flex: 1, minWidth: 200 }} value={obsTexto[e.id] || ""} onChange={(ev) => setObsTexto({ ...obsTexto, [e.id]: ev.target.value })} onKeyDown={(ev) => { if (ev.key === "Enter") agregarNota(); }} placeholder="Ej: hay que limpiar el condensador" />
                              <input style={{ ...inputStyle, width: 130 }} value={obsAutor[e.id] || ""} onChange={(ev) => setObsAutor({ ...obsAutor, [e.id]: ev.target.value })} placeholder="Quién (opcional)" />
                              <button style={btn(T.orange)} onClick={agregarNota}>Anotar</button>
                            </div>
                            {!pend.length && !resueltas.length && <p style={{ fontSize: 13, color: T.inkSoft, margin: "8px 0 0" }}>Sin observaciones. Anota lo que detecte el técnico (limpieza, repuesto por pedir, revisión pendiente…).</p>}
                            {pend.map((o) => (
                              <div key={o.id} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "7px 0", borderBottom: `1px solid ${T.line}`, fontSize: 14 }}>
                                <span style={{ width: 10, height: 10, borderRadius: 5, background: T.warn, marginTop: 5, flexShrink: 0 }} />
                                <span style={{ flex: 1 }}>
                                  {o.texto}
                                  <span style={{ display: "block", fontFamily: mono, fontSize: 11, color: T.inkSoft }}>
                                    {fmtF(o.creado)}{o.autor ? ` · ${o.autor}` : ""}{o.origen && o.origen !== "manual" ? ` · desde ${o.origen === "preventiva" ? "preventivo" : "falla"}` : ""}
                                  </span>
                                </span>
                                <button style={btnGhost(T.ok)} onClick={() => onResolverObs(o.id)}>Resuelto</button>
                                <button style={btnGhost(T.inkSoft)} onClick={() => onEliminarObs(o.id)}>×</button>
                              </div>
                            ))}
                            {resueltas.length > 0 && (
                              <button style={{ ...btnGhost(T.inkSoft), marginTop: 8 }} onClick={() => setVerResueltas({ ...verResueltas, [e.id]: !verResueltas[e.id] })}>
                                {verResueltas[e.id] ? "Ocultar resueltas" : `Ver resueltas (${resueltas.length})`}
                              </button>
                            )}
                            {verResueltas[e.id] && resueltas.map((o) => (
                              <div key={o.id} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "6px 0", borderBottom: `1px solid ${T.line}`, fontSize: 13, color: T.inkSoft }}>
                                <span style={{ marginTop: 1, flexShrink: 0, color: T.ok }}>✓</span>
                                <span style={{ flex: 1, textDecoration: "line-through" }}>{o.texto}</span>
                                <button style={btnGhost(T.inkSoft)} onClick={() => onResolverObs(o.id)}>Reabrir</button>
                                <button style={btnGhost(T.inkSoft)} onClick={() => onEliminarObs(o.id)}>×</button>
                              </div>
                            ))}
                          </div>
                        )}

                        {verHist && (
                          <div style={{ marginTop: 10, borderTop: `1px solid ${T.line}`, paddingTop: 8 }}>
                            {presiones.length > 0 && (
                              <div style={{ marginBottom: 12, padding: "8px 10px", background: "var(--c-soft,#F4F8FB)", border: `1px solid ${T.line}`, borderRadius: 6 }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 6 }}>
                                  <strong style={{ fontFamily: mono, fontSize: 12, color: T.steel }}>TENDENCIA DE PRESIÓN</strong>
                                  {presiones.length >= 2 && (() => {
                                    const dlt = presiones[presiones.length - 1].presion - presiones[0].presion;
                                    const txt = dlt <= -10 ? `▼ baja ${Math.abs(dlt)} psi · posible fuga` : dlt >= 10 ? `▲ sube ${dlt} psi` : "→ estable";
                                    const col = dlt <= -10 ? T.danger : dlt >= 10 ? T.warn : T.ok;
                                    return <span style={{ fontFamily: mono, fontSize: 12, fontWeight: 700, color: col }}>{txt}</span>;
                                  })()}
                                </div>
                                <div style={{ display: "flex", flexDirection: "column", gap: 3, marginTop: 6 }}>
                                  {(() => { const mx = Math.max(...presiones.map((p) => p.presion)) || 1; return presiones.map((p) => (
                                    <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: mono, fontSize: 11.5 }}>
                                      <span style={{ color: T.inkSoft, width: 70, flexShrink: 0 }}>{fmtF(p.fecha)}</span>
                                      <span style={{ flex: 1, height: 12, background: "var(--c-soft2,#E4EBF0)", borderRadius: 3, overflow: "hidden" }}>
                                        <span style={{ display: "block", height: "100%", width: `${(p.presion / mx) * 100}%`, background: T.steel, borderRadius: 3 }} />
                                      </span>
                                      <span style={{ width: 56, textAlign: "right", fontWeight: 700, color: T.ink }}>{p.presion} psi</span>
                                    </div>
                                  )); })()}
                                </div>
                                {presiones.length === 1 && <p style={{ fontSize: 11, color: T.inkSoft, margin: "6px 0 0" }}>Registra la presión en más atenciones para ver la tendencia.</p>}
                              </div>
                            )}
                            {!hist.length ? (
                              <p style={{ fontSize: 13, color: T.inkSoft, margin: 0 }}>Sin atenciones registradas todavía. Usa <strong>+ Falla</strong> o <strong>+ Preventivo</strong> para empezar su historial.</p>
                            ) : (
                              hist.slice(0, 10).map((a) => {
                                const nT = (a.tareas || []).length;
                                return (
                                  <div key={a.id} style={{ display: "flex", flexWrap: "wrap", rowGap: 4, gap: 10, alignItems: "flex-start", padding: "6px 0", borderBottom: `1px solid ${T.line}`, fontSize: 13 }}>
                                    <span style={{ fontFamily: mono, color: T.inkSoft, width: 82, flexShrink: 0 }}>{fmtF(a.fecha)}</span>
                                    <span style={{ fontFamily: mono, fontSize: 11, fontWeight: 700, padding: "1px 8px", borderRadius: 10, color: "#fff", background: a.tipo === "preventiva" ? (String(a.nota || "").indexOf("[PARCIAL]") === 0 ? T.steel : T.ok) : a.tipo === "revision" ? T.frio : T.danger, flexShrink: 0 }}>
                                      {a.tipo === "preventiva" ? (String(a.nota || "").indexOf("[PARCIAL]") === 0 ? "PREV. PARCIAL" : "PREVENTIVO") : a.tipo === "revision" ? "REVISIÓN" : "CORRECTIVO"}
                                    </span>
                                    <span style={{ flex: "1 1 200px", minWidth: 0 }}>
                                      {a.tipo === "preventiva"
                                        ? `${nT} tarea${nT === 1 ? "" : "s"} del checklist`
                                        : a.tipo === "revision"
                                        ? (a.causa || "Revisión / ajuste")
                                        : (a.causa || "Falla") + (a.horasFuera ? ` · ${a.horasFuera} h fuera de servicio` : "")}
                                      {a.kgGas > 0 ? ` · ${a.kgGas} ${unidadConsumo(area)}` : ""}{a.presion > 0 ? ` · ${a.presion} psi` : ""}{a.tecnico ? ` · ${a.tecnico}` : ""}
                                      {a.nota && <div style={{ color: T.inkSoft }}>{a.nota}</div>}
                                      {a.repuestos && a.repuestos.length > 0 && <div style={{ color: T.steel, fontSize: 12.5 }}>Repuestos: {a.repuestos.join(", ")}</div>}
                                      {(() => { const fl = fotosDe(a.id); return fl.length ? <MiniFotos lista={fl} onVer={(k) => onVerFotos(fl, k, `${e.nombre} · ${fmtFechaCorta(a.fecha)}`)} /> : null; })()}
                                      {verCostos && costos[a.id] && <div style={{ color: T.orange, fontSize: 12.5, fontFamily: mono }}>Costo: {fmtUSD(totalCosto(costos[a.id]))}{costos[a.id].horasHombre ? ` · ${costos[a.id].horasHombre} h-h` : ""}</div>}
                                    </span>
                                    <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                                      {onEditarAtencion && <button title="Editar registro" onClick={() => onEditarAtencion(a)} style={{ ...btnGhost(T.steel), padding: "2px 9px" }}>Editar</button>}
                                      {onEliminarAtencion && <button title="Eliminar registro" onClick={() => onEliminarAtencion(a.id)} style={{ ...btnGhost(T.danger), padding: "2px 9px" }}>×</button>}
                                    </div>
                                  </div>
                                );
                              })
                            )}
                            {hist.length > 10 && <p style={{ fontSize: 12, color: T.inkSoft, margin: "6px 0 0" }}>Mostrando las 10 más recientes de {hist.length}.</p>}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

      {retirados.length > 0 && (
        <section style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: 16 }}>
          <button onClick={() => setVerRetirados((v) => !v)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, background: "transparent", border: "none", cursor: "pointer", textAlign: "left", fontFamily: body, padding: 0 }}>
            <span style={{ fontFamily: mono, fontSize: 15, color: T.steel }}>{verRetirados ? "▼" : "▶"}</span>
            <h2 style={{ ...h2Style, margin: 0 }}>Equipos retirados ({retirados.length})</h2>
          </button>
          {verRetirados && (
            <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
              <p style={{ fontSize: 12.5, color: T.inkSoft, margin: 0 }}>Equipos dados de baja o reemplazados. Salen de las alertas y del inventario activo, pero su historial de fallas y preventivos se conserva en el Análisis.</p>
              {retirados.map((e) => (
                <div key={e.id} style={{ display: "flex", alignItems: "center", gap: 10, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: "8px 12px", flexWrap: "wrap" }}>
                  <strong style={{ fontFamily: display, fontSize: 16, textTransform: "uppercase" }}>{e.nombre}</strong>
                  <span style={{ fontFamily: mono, fontSize: 12.5, color: T.inkSoft, flex: 1, minWidth: 160 }}>{gerenciaDe(e)} · {e.ubicacion}{e.fechaRetiro ? ` · retirado ${fmtF(e.fechaRetiro)}` : ""}{e.reemplazo ? ` · reemplazado por ${e.reemplazo}` : ""}</span>
                  {puede && onEliminar && <button style={btnGhost(T.danger)} onClick={() => onEliminar(e.id)}>Eliminar definitivo</button>}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {reemplazando && (
        <div onClick={() => setReemplazando(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div onClick={(ev) => ev.stopPropagation()} style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderTop: `5px solid ${T.frio}`, borderRadius: 10, padding: 18, maxWidth: 840, width: "100%", maxHeight: "90vh", overflowY: "auto" }}>
            <h2 style={h2Style}>Reemplazar equipo</h2>
            <p style={{ fontSize: 13, color: T.inkSoft, margin: "0 0 10px" }}>El equipo anterior pasará a <strong>retirado</strong> (sale de alertas, pero su historial se conserva) y se registrará este equipo nuevo en la misma ubicación, empezando limpio. Coloca el código y serial del equipo nuevo.</p>
            <FichaCampos f={fe} set={setE} gerenciasExistentes={gerenciasExistentes} idLista="lista-gerencias-reemp" area={area} />
            <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
              <button style={{ ...btn(T.frio), opacity: valida(fe) ? 1 : 0.5 }} disabled={!valida(fe)} onClick={guardarReemplazo}>Confirmar reemplazo</button>
              <button style={btnGhost(T.inkSoft)} onClick={() => setReemplazando(null)}>Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {editando && (
        <div onClick={() => setEditando(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div onClick={(ev) => ev.stopPropagation()} style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderTop: `5px solid ${T.orange}`, borderRadius: 10, padding: 18, maxWidth: 840, width: "100%", maxHeight: "90vh", overflowY: "auto" }}>
            <h2 style={h2Style}>Editar ficha técnica · {fe.nombre || "equipo"}</h2>
            <FichaCampos f={fe} set={setE} gerenciasExistentes={gerenciasExistentes} idLista="lista-gerencias-edit" area={area} />
            <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
              <button style={{ ...btn(T.orange), opacity: valida(fe) ? 1 : 0.5 }} disabled={!valida(fe)} onClick={guardarEdicion}>Guardar cambios</button>
              <button style={btnGhost(T.inkSoft)} onClick={() => setEditando(null)}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================ REGISTRAR (atenciones + lecturas) */
function Registrar({ equipos, onAtencion, onLectura, preseleccion, onObservacion, editar, onActualizar, onCancelEdit, area, verCostos = false, costos = {}, fotosOK = false, fotosDe = () => [], onBorrarFoto = () => {}, puedeBorrarFoto = () => false, onVerFotos = () => {} }) {
  const [nuevasFotos, setNuevasFotos] = useState([]); /* fotos elegidas, aún sin guardar */
  const [procFotos, setProcFotos] = useState(false);
  const tarifa = numCosto(area && area.tarifaHora);
  const cstVacio = { repuestos: "", servicio: "", horasHombre: "", manoObra: "" };
  const [cst, setCst] = useState(cstVacio);
  const [moManual, setMoManual] = useState(false);
  const [cstAbierto, setCstAbierto] = useState(false);
  const setC = (k) => (e) => {
    const v = e.target.value;
    setCst((c) => {
      const n = { ...c, [k]: v };
      if (k === "horasHombre" && !moManual && tarifa > 0) n.manoObra = v === "" ? "" : String(Math.round(numCosto(v) * tarifa * 100) / 100);
      return n;
    });
    if (k === "manoObra") setMoManual(v !== "");
  };
  const cstTotal = totalCosto(cst);
  const cstCargado = Object.values(cst).some((v) => v !== "" && v != null);
  const uMed = area?.unidad || "°C";
  const lMed = area?.mide || "Temperatura";
  const usaRefReg = !area || area.usaRefrigerante;
  const usaConsReg = !!(area && area.usaConsumible);
  const muestraConsumo = usaRefReg || usaConsReg;
  const labelConsumo = usaRefReg ? "Refrigerante cargado (kg)" : `${area?.consumibleNombre || "Consumible"} usado${area?.consumibleUnidad ? " (" + area.consumibleUnidad + ")" : ""}`;
  const causasReg = (area && area.causas && area.causas.length) ? [...area.causas, "Otra"] : CAUSAS_FALLA;
  const tareasDe = (eqX) => (area && area.tareas && area.tareas.length) ? area.tareas : (eqX ? (CHECKLISTS[eqX.tipo] || CHECKLISTS["Otro"]) : []);
  const [modo, setModo] = useState("correctiva");
  const [f, setF] = useState({ equipoId: "", fecha: hoy(), causa: "", horasFuera: "", kgGas: "", presion: "", tecnico: "", nota: "", valor: "" });
  const [checks, setChecks] = useState({});
  const [obsPend, setObsPend] = useState("");
  const [causaOtra, setCausaOtra] = useState("");
  const [reinicia, setReinicia] = useState(true);
  const [extras, setExtras] = useState([]); /* tareas/chequeos propios añadidos a mano */
  const [extraTxt, setExtraTxt] = useState("");
  const [editId, setEditId] = useState(null);
  const [repSel, setRepSel] = useState({});
  const [repCustom, setRepCustom] = useState([]);
  const [repTxt, setRepTxt] = useState("");
  const toggleRep = (r) => setRepSel((st) => ({ ...st, [r]: !st[r] }));
  const addRepCustom = () => { const t = repTxt.trim(); if (!t) return; setRepCustom((xs) => [...xs, t]); setRepTxt(""); };
  const delRepCustom = (i) => setRepCustom((xs) => xs.filter((_, k) => k !== i));
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const addExtra = () => { const t = extraTxt.trim(); if (!t) return; setExtras((xs) => [...xs, { texto: t, hecho: true }]); setExtraTxt(""); };
  const toggleExtra = (i) => setExtras((xs) => xs.map((x, k) => (k === i ? { ...x, hecho: !x.hecho } : x)));
  const delExtra = (i) => setExtras((xs) => xs.filter((_, k) => k !== i));

  /* llegada desde la tarjeta de un equipo: lo deja seleccionado y en el modo pedido */
  useEffect(() => {
    if (!preseleccion) return;
    if (preseleccion.modo) setModo(preseleccion.modo);
    setF((p) => ({ ...p, equipoId: preseleccion.equipoId || "" }));
    setChecks({}); setExtras([]); setRepSel({}); setRepCustom([]);
  }, [preseleccion]);

  useEffect(() => {
    if (!editar) return;
    const esRevE = editar.tipo === "revision";
    const esPrevE = editar.tipo === "preventiva";
    setModo(esRevE ? "revision" : esPrevE ? "preventiva" : "correctiva");
    const causaEnLista = (esRevE ? REV_HALLAZGOS : causasReg).includes(editar.causa);
    const notaLimpia = String(editar.nota || "").replace(/^\[PARCIAL\]\s*/, "");
    setF({
      equipoId: editar.equipoId || "", fecha: String(editar.fecha || hoy()).slice(0, 10),
      causa: esPrevE ? "" : (causaEnLista ? editar.causa : (editar.causa ? "Otra" : "")),
      horasFuera: esPrevE ? "" : String(editar.horasFuera ?? ""),
      kgGas: editar.kgGas ? String(editar.kgGas) : "", presion: editar.presion ? String(editar.presion) : "",
      tecnico: editar.tecnico || "", nota: notaLimpia, valor: "",
    });
    setCausaOtra(!esPrevE && !causaEnLista && editar.causa ? editar.causa : "");
    const eqE = equipos.find((x) => x.id === editar.equipoId);
    const predef = tareasDe(eqE);
    const ch = {}; const ex = [];
    (editar.tareas || []).forEach((t) => { if (predef.includes(t)) ch[t] = true; else ex.push({ texto: t, hecho: true }); });
    setChecks(ch); setExtras(ex); setExtraTxt("");
    const rs = {}; const rc = [];
    (editar.repuestos || []).forEach((r) => { if (REPUESTOS_COMUNES.includes(r)) rs[r] = true; else rc.push(r); });
    setRepSel(rs); setRepCustom(rc); setRepTxt("");
    setReinicia(String(editar.nota || "").indexOf("[PARCIAL]") !== 0);
    setObsPend("");
    setEditId(editar.id);
    const cE = costos[editar.id];
    const aTxt = (n) => (n ? String(n) : "");
    setCst(cE ? { repuestos: aTxt(cE.repuestos), servicio: aTxt(cE.servicio), horasHombre: aTxt(cE.horasHombre), manoObra: aTxt(cE.manoObra) } : cstVacio);
    setMoManual(!!(cE && cE.manoObra && !(tarifa > 0 && Math.abs(cE.manoObra - cE.horasHombre * tarifa) < 0.01)));
    setCstAbierto(!!cE);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }, [editar]);

  const eq = equipos.find((x) => x.id === f.equipoId);
  const tareas = tareasDe(eq);
  const nHechas = tareas.filter((t) => checks[t]).length;
  const extrasHechas = extras.filter((x) => x.hecho).length;
  const repuestosSel = [...REPUESTOS_COMUNES.filter((r) => repSel[r]), ...repCustom];

  const esFalla = modo === "correctiva";
  const esPrev = modo === "preventiva";
  const esRev = modo === "revision";
  const esLectura = modo === "lectura";

  const listo = f.equipoId && f.fecha && (
    (esFalla && f.causa && f.horasFuera !== "") ||
    (esPrev && (nHechas + extrasHechas) > 0) ||
    (esRev && f.causa) ||
    (esLectura && f.valor !== "")
  );

  const guardar = () => {
    if (!listo) return;
    if (esLectura) {
      const ev = evaluarLectura(eq, +f.valor);
      onLectura({ equipoId: f.equipoId, fecha: f.fecha, valor: +f.valor, fuera: ev.fuera, tecnico: f.tecnico.trim() });
      setF({ ...f, valor: "" });
      return;
    }
    if (editId) {
      const notaFinal = (esPrev && !reinicia) ? ("[PARCIAL] " + f.nota.trim()).trim() : f.nota.trim();
      onActualizar({
        id: editId, equipoId: f.equipoId, tipo: modo, fecha: f.fecha,
        causa: (esFalla || esRev) ? (f.causa === "Otra" && causaOtra.trim() ? causaOtra.trim() : f.causa) : "",
        horasFuera: esFalla ? +f.horasFuera : 0,
        kgGas: f.kgGas === "" ? 0 : +f.kgGas, presion: f.presion === "" ? 0 : +f.presion,
        tecnico: f.tecnico.trim(), nota: notaFinal,
        tareas: esPrev ? [...tareas.filter((t) => checks[t]), ...extras.filter((x) => x.hecho).map((x) => x.texto)] : [],
        repuestos: (esFalla || esPrev) ? repuestosSel : [],
        ...(verCostos ? { _costo: cstCargado ? cst : null } : {}),
        ...(nuevasFotos.length ? { _fotos: nuevasFotos } : {}),
      });
      setEditId(null); setCst(cstVacio); setMoManual(false); setCstAbierto(false); setNuevasFotos([]);
      setF({ ...f, causa: "", horasFuera: "", kgGas: "", presion: "", nota: "" });
      setCausaOtra(""); setChecks({}); setReinicia(true); setExtras([]); setExtraTxt(""); setObsPend(""); setRepSel({}); setRepCustom([]); setRepTxt("");
      return;
    }
    onAtencion({
      equipoId: f.equipoId, tipo: modo, fecha: f.fecha,
      causa: (esFalla || esRev) ? (f.causa === "Otra" && causaOtra.trim() ? causaOtra.trim() : f.causa) : "", horasFuera: esFalla ? +f.horasFuera : 0,
      kgGas: f.kgGas === "" ? 0 : +f.kgGas, presion: f.presion === "" ? 0 : +f.presion, tecnico: f.tecnico.trim(), nota: f.nota.trim(),
      tareas: esPrev ? [...tareas.filter((t) => checks[t]), ...extras.filter((x) => x.hecho).map((x) => x.texto)] : [],
      reinicia: esPrev ? reinicia : true,
      repuestos: (esFalla || esPrev) ? repuestosSel : [],
      ...(verCostos && cstCargado ? { _costo: cst } : {}),
      ...(nuevasFotos.length ? { _fotos: nuevasFotos } : {}),
    });
    setCst(cstVacio); setMoManual(false); setCstAbierto(false); setNuevasFotos([]);
    if (obsPend.trim() && onObservacion) onObservacion({ equipoId: f.equipoId, texto: obsPend.trim(), autor: f.tecnico.trim(), origen: modo });
    setObsPend("");
    setF({ ...f, causa: "", horasFuera: "", kgGas: "", presion: "", nota: "" });
    setCausaOtra("");
    setChecks({});
    setReinicia(true);
    setExtras([]);
    setExtraTxt("");
    setRepSel({}); setRepCustom([]); setRepTxt("");
  };

  if (!equipos.length) return <p style={{ color: T.inkSoft }}>Primero registra un equipo en la pestaña <strong>Equipos</strong>.</p>;

  const tipoLogico = esFalla ? "correctivo" : esRev ? "revision" : esLectura ? "lectura" : (reinicia ? "prev_total" : "prev_parcial");
  const elegirTipo = (t) => {
    if (t === "correctivo") setModo("correctiva");
    else if (t === "prev_total") { setModo("preventiva"); setReinicia(true); }
    else if (t === "prev_parcial") { setModo("preventiva"); setReinicia(false); }
    else if (t === "revision") setModo("revision");
    else if (t === "lectura") setModo("lectura");
  };
  const botonesTipo = [["correctivo", "Correctivo", T.danger], ["prev_total", "Prev. total", T.ok], ["prev_parcial", "Prev. parcial", T.steel], ["revision", "Revisión / ajuste", T.frio], ["lectura", "Lectura", T.orange]];

  return (
    <div style={{ maxWidth: 760 }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
        {botonesTipo.map(([k, lbl, col]) => (
          <button key={k} onClick={() => elegirTipo(k)}
            style={{ ...(tipoLogico === k ? btn(col, true) : btnGhost(T.inkSoft)) }}>
            {lbl}
          </button>
        ))}
      </div>

      <section style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: 16 }}>
        {editId && <div style={{ background: "rgba(74,74,70,0.10)", border: `1.5px solid ${T.steel}`, borderRadius: 8, padding: "8px 12px", marginBottom: 10, fontSize: 13 }}>✎ Editando un registro existente. Corrige los datos y pulsa <strong>Guardar cambios</strong>.</div>}
        <h2 style={h2Style}>
          {esFalla ? "Registrar mantenimiento correctivo" : esRev ? "Registrar revisión / ajuste" : esPrev ? (reinicia ? "Registrar preventivo total" : "Registrar preventivo parcial") : `Registrar lectura de ${lMed.toLowerCase()}`}
          <Ayuda texto={esFalla
            ? "El equipo falló y se reparó: registra la causa raíz, las horas que estuvo fuera de servicio, el técnico y el gas usado si hubo recarga. Alimenta la disponibilidad, el Pareto y el control de refrigerante."
            : esRev
            ? "Revisión o ajuste operativo SIN falla del equipo (se encontró apagado, desconfigurado, se reinició o ajustó). Queda en el historial pero NO cuenta como falla en el Pareto ni reinicia el ciclo de preventivo."
            : esPrev
            ? "Mantenimiento programado ejecutado: marca las tareas del checklist. En 'Prev. total' el semáforo del equipo se reinicia; en 'Prev. parcial' NO se reinicia y se deja un pendiente de preventivo completo."
            : "Toma rápida de temperatura del equipo (termómetro o display). Si está fuera del rango objetivo definido en la ficha, el tablero lo alertará — detectar la desviación es anticiparse a la falla."} />
        </h2>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 8 }}>
          <Field label="Equipo" ancho={220}>
            <select style={inputStyle} value={f.equipoId} onChange={(e) => { setF({ ...f, equipoId: e.target.value }); setChecks({}); setExtras([]); setRepSel({}); setRepCustom([]); }}>
              <option value="">Selecciona…</option>
              {equipos.map((e) => <option key={e.id} value={e.id}>{e.nombre} · {gerenciaDe(e)} · {e.ubicacion}</option>)}
            </select>
          </Field>
          <Field label="Fecha">
            <input style={inputStyle} type="date" value={f.fecha} onChange={set("fecha")} />
          </Field>
          <Field label="Técnico" ayuda="Quién ejecutó la atención o tomó la lectura. Da trazabilidad al trabajo del área.">
            <input style={inputStyle} value={f.tecnico} onChange={set("tecnico")} placeholder="J. Pérez" />
          </Field>

          {(esFalla || esRev) && (
            <>
              <Field label={esRev ? "Hallazgo" : "Causa de la falla"} ancho={200}>
                <select style={inputStyle} value={f.causa} onChange={set("causa")}>
                  <option value="">Selecciona…</option>
                  {(esRev ? REV_HALLAZGOS : causasReg).map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
              {f.causa === "Otra" && (
                <Field label={esRev ? "¿Qué se encontró?" : "¿Cuál fue la falla?"} ancho={240} ayuda="Escríbelo tal cual para que quede registrado con su nombre real en el análisis.">
                  <input style={inputStyle} value={causaOtra} onChange={(e) => setCausaOtra(e.target.value)} placeholder={esRev ? "Ej: se encontró en modo ventilador" : "Ej: capacitor de arranque dañado"} />
                </Field>
              )}
              {esFalla && (
                <Field label="Horas fuera de servicio" ayuda="Desde que dejó de funcionar (o se reportó) hasta quedar operativo. Si duró dos días, son 48.">
                  <input style={inputStyle} type="number" min="0" step="0.5" value={f.horasFuera} onChange={set("horasFuera")} placeholder="4" />
                </Field>
              )}
            </>
          )}

          {esLectura && (
            <Field label={`${lMed} medida (${uMed})`}>
              <input style={inputStyle} type="number" step="0.1" value={f.valor} onChange={set("valor")} placeholder="4.5" />
            </Field>
          )}

          {(esFalla || esPrev) && muestraConsumo && (
            <Field label={labelConsumo} ayuda={usaRefReg ? "Si se recargó gas, anota los kilos. El sistema acumula el consumo por equipo: un equipo que pide gas todos los meses tiene una fuga crónica — dato clave para justificar su reparación de fondo o reemplazo." : "Cuánto de este consumible se usó en esta atención. El sistema acumula el total por equipo y por área."}>
              <input style={inputStyle} type="number" min="0" step="0.1" value={f.kgGas} onChange={set("kgGas")} placeholder="0" />
            </Field>
          )}

          {(esFalla || esPrev) && usaRefReg && (
            <Field label="Presión final (psi)" ayuda="Presión a la que quedó el sistema tras la atención (lectura de diagnóstico). Es distinta de los kilos de gas: los kg son la cantidad cargada; los psi son la presión de operación. Opcional.">
              <input style={inputStyle} type="number" min="0" step="1" value={f.presion} onChange={set("presion")} placeholder="Ej: 110" />
            </Field>
          )}

          {!esLectura && (
            <Field label="Observaciones (opcional)" ancho={240}>
              <input style={inputStyle} value={f.nota} onChange={set("nota")} placeholder={esFalla ? "Se reemplazó capacitor del ventilador" : "Sin novedades"} />
            </Field>
          )}

          {!esLectura && (
            <Field label="Pendiente detectado (opcional)" ancho={240} ayuda="Algo que quedó por hacer y que este equipo necesita a futuro (limpiar condensador, pedir un repuesto, revisar una fuga). Se guarda como pendiente en la ficha del equipo y aparece resaltado hasta que se marque como resuelto.">
              <input style={inputStyle} value={obsPend} onChange={(e) => setObsPend(e.target.value)} placeholder="Hay que limpiar el condensador" />
            </Field>
          )}
        </div>

        {esPrev && eq && (
          <div style={{ marginTop: 14, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: 14, background: "var(--c-inpbg,#FAFBFC)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
              <strong style={{ fontFamily: display, fontSize: 17, textTransform: "uppercase" }}>
                Checklist · {eq.tipo}
              </strong>
              <span style={{ fontFamily: mono, fontSize: 13, color: nHechas === tareas.length ? T.ok : T.inkSoft }}>
                {nHechas} / {tareas.length}{extras.length ? ` (+${extrasHechas} extra)` : ""} tareas
              </span>
            </div>
            {tareas.map((t) => (
              <label key={t} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "6px 0", borderBottom: `1px solid ${T.line}`, cursor: "pointer", fontSize: 14 }}>
                <input type="checkbox" checked={!!checks[t]} onChange={() => setChecks({ ...checks, [t]: !checks[t] })} style={{ width: 17, height: 17, marginTop: 2, accentColor: T.ok, flexShrink: 0 }} />
                <span style={{ color: checks[t] ? T.ink : T.inkSoft, textDecoration: checks[t] ? "none" : "none" }}>{t}</span>
              </label>
            ))}
            {extras.map((x, i) => (
              <div key={`ex-${i}`} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "6px 0", borderBottom: `1px solid ${T.line}`, fontSize: 14 }}>
                <input type="checkbox" checked={x.hecho} onChange={() => toggleExtra(i)} style={{ width: 17, height: 17, marginTop: 2, accentColor: T.ok, flexShrink: 0 }} />
                <span style={{ color: x.hecho ? T.ink : T.inkSoft, flex: 1 }}>{x.texto}</span>
                <button type="button" onClick={() => delExtra(i)} title="Quitar" style={{ background: "none", border: "none", cursor: "pointer", color: T.danger, fontSize: 18, lineHeight: 1, padding: "0 4px", flexShrink: 0 }}>×</button>
              </div>
            ))}
            <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
              <input value={extraTxt} onChange={(e) => setExtraTxt(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addExtra(); } }} placeholder="Otra tarea o chequeo (ej: equipo encontrado apagado, se ajustó a 22 °C)" style={{ ...inputStyle, flex: 1, minWidth: 200 }} />
              <button type="button" onClick={addExtra} disabled={!extraTxt.trim()} style={{ ...btnGhost(T.ok), opacity: extraTxt.trim() ? 1 : 0.5 }}>+ Añadir</button>
            </div>
            <p style={{ fontSize: 12, color: T.inkSoft, margin: "8px 0 0" }}>
              Marca las tareas ejecutadas o añade las tuyas con “+ Añadir” (para inspecciones o chequeos fuera de la lista). Quedan en el historial como evidencia.
            </p>
            <label style={{ display: "flex", gap: 10, alignItems: "flex-start", marginTop: 12, padding: "10px 12px", borderRadius: 8, background: reinicia ? "rgba(46,139,87,0.08)" : "rgba(74,74,70,0.10)", border: `1.5px solid ${reinicia ? T.ok : T.steel}`, cursor: "pointer" }}>
              <input type="checkbox" checked={reinicia} onChange={() => setReinicia(!reinicia)} style={{ width: 18, height: 18, marginTop: 1, accentColor: T.ok, flexShrink: 0 }} />
              <span style={{ fontSize: 13.5 }}>
                <strong>Reiniciar el ciclo de preventivo</strong> (mantenimiento completo).
                <span style={{ display: "block", color: T.inkSoft, fontSize: 12.5, marginTop: 2 }}>
                  {reinicia
                    ? "Al guardar, el semáforo del equipo vuelve a cero."
                    : "Preventivo PARCIAL: el semáforo NO se reinicia y se deja un pendiente \u201cFalta preventivo completo\u201d para que los demás lo vean. Se cierra solo cuando se haga el preventivo completo."}
                </span>
              </span>
            </label>
          </div>
        )}

        {esPrev && !eq && <p style={{ fontSize: 13, color: T.inkSoft, marginTop: 10 }}>Selecciona el equipo para ver su checklist de preventivo.</p>}

        {esLectura && eq && (
          <p style={{ fontSize: 13, color: T.inkSoft, marginTop: 10 }}>
            Rango objetivo de {eq.nombre}: {eq.tempMin !== "" && eq.tempMin != null ? `${eq.tempMin} ${uMed}` : "—"} a {eq.tempMax !== "" && eq.tempMax != null ? `${eq.tempMax} ${uMed}` : "—"}{(eq.tempMin === "" || eq.tempMin == null) && (eq.tempMax === "" || eq.tempMax == null) ? " (sin rango definido en la ficha — la lectura se guarda sin evaluación)" : ""}.
          </p>
        )}

        {(esFalla || esPrev) && eq && (
          <div style={{ marginTop: 14, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: 14, background: "var(--c-inpbg,#FAFBFC)" }}>
            <strong style={{ fontFamily: display, fontSize: 16, textTransform: "uppercase" }}>Repuestos utilizados <span style={{ fontFamily: mono, fontSize: 12, color: T.inkSoft, textTransform: "none" }}>(opcional)</span></strong>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "2px 14px", marginTop: 8 }}>
              {REPUESTOS_COMUNES.map((r) => (
                <label key={r} style={{ display: "flex", gap: 7, alignItems: "center", cursor: "pointer", fontSize: 13.5, width: "calc(50% - 14px)", minWidth: 180, padding: "3px 0" }}>
                  <input type="checkbox" checked={!!repSel[r]} onChange={() => toggleRep(r)} style={{ width: 16, height: 16, accentColor: T.steel, flexShrink: 0 }} />
                  <span style={{ color: repSel[r] ? T.ink : T.inkSoft }}>{r}</span>
                </label>
              ))}
            </div>
            {repCustom.map((r, i) => (
              <div key={`rc-${i}`} style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 6, fontSize: 13.5 }}>
                <span style={{ color: T.steel, fontWeight: 700 }}>•</span>
                <span style={{ flex: 1 }}>{r}</span>
                <button type="button" onClick={() => delRepCustom(i)} title="Quitar" style={{ background: "none", border: "none", cursor: "pointer", color: T.danger, fontSize: 18, lineHeight: 1 }}>×</button>
              </div>
            ))}
            <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
              <input value={repTxt} onChange={(e) => setRepTxt(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addRepCustom(); } }} placeholder="Otro repuesto (ej: válvula de expansión)" style={{ ...inputStyle, flex: 1, minWidth: 200 }} />
              <button type="button" onClick={addRepCustom} disabled={!repTxt.trim()} style={{ ...btnGhost(T.steel), opacity: repTxt.trim() ? 1 : 0.5 }}>+ Añadir</button>
            </div>
            <p style={{ fontSize: 12, color: T.inkSoft, margin: "8px 0 0" }}>Marca los repuestos usados o añade otros. Queda en el historial para control de inventario.</p>
          </div>
        )}

        {fotosOK && (esFalla || esPrev || esRev) && eq && (() => {
          const existentes = editId ? fotosDe(editId) : [];
          const total = existentes.length + nuevasFotos.length;
          const libres = Math.max(0, MAX_FOTOS - total);
          const elegir = (momento) => async (ev) => {
            const files = Array.from(ev.target.files || []).slice(0, libres); ev.target.value = "";
            if (!files.length) return;
            setProcFotos(true);
            const listas = [];
            for (const file of files) { try { const c = await comprimirFoto(file); listas.push({ id: uid(), momento, dataUrl: c.dataUrl }); } catch (e) { /* imagen no legible */ } }
            setNuevasFotos((xs) => [...xs, ...listas].slice(0, MAX_FOTOS - existentes.length));
            setProcFotos(false);
          };
          const casilla = { position: "relative", width: 78, height: 78, borderRadius: 6, overflow: "hidden", flexShrink: 0 };
          const fila = (momento, etiqueta, color) => {
            const ex = existentes.filter((x) => x.momento === momento); const nu = nuevasFotos.filter((x) => x.momento === momento);
            return (
              <div style={{ marginTop: 10 }}>
                <div style={{ fontFamily: mono, fontSize: 11, color: T.inkSoft, letterSpacing: "0.05em" }}>{etiqueta}</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 5 }}>
                  {ex.map((x) => (
                    <div key={x.id} style={{ ...casilla, border: `1.5px solid ${color}` }}>
                      <button type="button" onClick={() => onVerFotos(existentes, existentes.indexOf(x), eq.nombre)} style={{ padding: 0, border: "none", width: "100%", height: "100%", cursor: "pointer", background: T.bg }}><img src={x.pendiente ? x.url : fotoTam(x.url, 156, 156)} alt={`Foto ${etiqueta.toLowerCase()}`} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /></button>
                      {puedeBorrarFoto(x) && <button type="button" aria-label="Eliminar foto" onClick={() => onBorrarFoto(x)} style={{ position: "absolute", top: 3, right: 3, width: 22, height: 22, borderRadius: 11, border: "none", background: "rgba(0,0,0,0.7)", color: "#fff", cursor: "pointer", fontSize: 12 }}>✕</button>}
                    </div>
                  ))}
                  {nu.map((x) => (
                    <div key={x.id} style={{ ...casilla, border: `1.5px dashed ${color}` }}>
                      <img src={x.dataUrl} alt={`Foto nueva ${etiqueta.toLowerCase()}`} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                      <button type="button" aria-label="Quitar foto" onClick={() => setNuevasFotos((xs) => xs.filter((y) => y.id !== x.id))} style={{ position: "absolute", top: 3, right: 3, width: 22, height: 22, borderRadius: 11, border: "none", background: "rgba(0,0,0,0.7)", color: "#fff", cursor: "pointer", fontSize: 12 }}>✕</button>
                      <span style={{ position: "absolute", left: 3, bottom: 3, fontFamily: mono, fontSize: 9.5, padding: "1px 4px", borderRadius: 3, background: T.orange, color: "#141414" }}>nueva</span>
                    </div>
                  ))}
                  {libres > 0 && (
                    <label style={{ ...casilla, border: `1.5px dashed ${T.orange}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, cursor: procFotos ? "wait" : "pointer", color: T.orange, fontFamily: mono, fontSize: 10.5, textAlign: "center", lineHeight: 1.2 }}>
                      <span style={{ fontSize: 22, lineHeight: 1 }}>+</span>{procFotos ? "Procesando…" : "Tomar o elegir"}
                      <input type="file" accept="image/*" multiple onChange={elegir(momento)} disabled={procFotos} style={{ display: "none" }} />
                    </label>
                  )}
                </div>
              </div>
            );
          };
          return (
            <div style={{ marginTop: 14, border: `1.5px solid ${nuevasFotos.length ? T.orange : T.line}`, borderRadius: 8, padding: 14, background: "var(--c-inpbg,#FAFBFC)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <strong style={{ fontFamily: display, fontSize: 16, textTransform: "uppercase" }}>Evidencia fotográfica</strong>
                <span style={{ fontFamily: mono, fontSize: 12, color: T.inkSoft }}>opcional</span>
                <span style={{ marginLeft: "auto", fontFamily: mono, fontSize: 12, color: total ? T.orange : T.inkSoft }}>{total} de {MAX_FOTOS}</span>
              </div>
              {fila("antes", "ANTES", T.danger)}
              {fila("despues", "DESPUÉS", T.ok)}
              <p style={{ fontSize: 12, color: T.inkSoft, margin: "10px 0 0" }}>Las fotos se reducen en el celular y se suben al guardar. Si no hay señal, quedan en espera y se suben solas. Todo el equipo de trabajo podrá verlas en el historial.</p>
            </div>
          );
        })()}

        {verCostos && !esLectura && eq && (
          <div style={{ marginTop: 14, border: `1.5px solid ${cstCargado ? T.orange : T.line}`, borderRadius: 8, padding: 14, background: "var(--c-inpbg,#FAFBFC)" }}>
            <button type="button" aria-expanded={cstAbierto} onClick={() => setCstAbierto((v) => !v)} style={{ display: "flex", width: "100%", alignItems: "center", gap: 8, background: "transparent", border: "none", padding: 0, cursor: "pointer", color: T.ink, textAlign: "left" }}>
              <strong style={{ fontFamily: display, fontSize: 16, textTransform: "uppercase" }}>Costos</strong>
              <span style={{ fontFamily: mono, fontSize: 12, color: T.inkSoft }}>opcional · USD</span>
              <span style={{ marginLeft: "auto", fontFamily: mono, fontSize: 13, color: cstCargado ? T.orange : T.inkSoft }}>{cstCargado ? fmtUSD(cstTotal) : ""} {cstAbierto ? "▴" : "▾"}</span>
            </button>
            {cstAbierto && (
              <>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 10 }}>
                  <Field label="Repuestos y materiales ($)" ancho={170}><input type="number" min="0" step="0.01" inputMode="decimal" value={cst.repuestos} onChange={setC("repuestos")} placeholder="0" style={inputStyle} /></Field>
                  <Field label="Servicio externo ($)" ancho={170} ayuda="Contratista, taller o servicio técnico de afuera."><input type="number" min="0" step="0.01" inputMode="decimal" value={cst.servicio} onChange={setC("servicio")} placeholder="0" style={inputStyle} /></Field>
                  <Field label="Horas-hombre" ancho={150} ayuda="Suma de horas de todos los que trabajaron. Ej: 2 técnicos × 3 h = 6."><input type="number" min="0" step="0.5" inputMode="decimal" value={cst.horasHombre} onChange={setC("horasHombre")} placeholder="0" style={inputStyle} /></Field>
                  <Field label="Mano de obra ($)" ancho={170} ayuda={tarifa > 0 ? `Se calcula sola: horas-hombre × ${fmtUSD(tarifa)}/h (tarifa del área). Puedes cambiarla a mano.` : "Configura la tarifa por hora en Áreas para que se calcule sola."}><input type="number" min="0" step="0.01" inputMode="decimal" value={cst.manoObra} onChange={setC("manoObra")} placeholder="0" style={inputStyle} /></Field>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10, paddingTop: 10, borderTop: `1px dashed ${T.line}`, flexWrap: "wrap" }}>
                  <span style={{ fontFamily: mono, fontSize: 12, color: T.inkSoft }}>TOTAL DE ESTA ATENCIÓN</span>
                  <strong style={{ marginLeft: "auto", fontFamily: mono, fontSize: 20, color: T.orange }}>{fmtUSD(cstTotal)}</strong>
                </div>
                <p style={{ fontSize: 12, color: T.inkSoft, margin: "6px 0 0" }}>Si no conoces un costo, déjalo en blanco y complétalo después editando el registro. Solo administradores y jefes ven estos montos.</p>
              </>
            )}
          </div>
        )}

        <div style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap", alignItems: "center" }}>
          <button style={{ ...btn(editId ? T.steel : T.orange), opacity: listo ? 1 : 0.5 }} disabled={!listo} onClick={guardar}>
            {editId ? "Guardar cambios" : "Guardar registro"}
          </button>
          {editId && (
            <button style={btnGhost(T.inkSoft)} onClick={() => {
              setEditId(null); setCst(cstVacio); setMoManual(false); setCstAbierto(false); setNuevasFotos([]);
              setF({ ...f, causa: "", horasFuera: "", kgGas: "", presion: "", nota: "" });
              setCausaOtra(""); setChecks({}); setReinicia(true); setExtras([]); setExtraTxt(""); setObsPend(""); setRepSel({}); setRepCustom([]); setRepTxt("");
              if (onCancelEdit) onCancelEdit();
            }}>Cancelar edición</button>
          )}
        </div>
      </section>
    </div>
  );
}

/* ============================================================ JORNADAS DE MANTENIMIENTO POR ÁREA */
function Jornadas({ equipos, jornadas, onRegistrar, onEliminar, onActualizar }) {
  const JORNADA_CHECKLIST = ["Limpieza de filtros de aire", "Limpieza de serpentines (evaporador y condensador)", "Verificación de carga de refrigerante y presiones", "Revisión de conexiones eléctricas y contactor", "Medición de amperaje del compresor", "Limpieza de bandeja y drenaje de condensado", "Verificación de temperatura de operación", "Ajuste de termostato"];
  const gerencias = [...new Set(equipos.map(gerenciaDe))].sort();
  const [f, setF] = useState({ gerencia: "", fechaInicio: hoy(), fechaFin: hoy(), tecnico: "", nota: "" });
  const [sel, setSel] = useState({});      // equipoId -> bool (equipos atendidos)
  const [checks, setChecks] = useState({}); // tarea -> bool (checklist de la jornada)
  const [fotos, setFotos] = useState([]);
  const [editId, setEditId] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const equiposDelArea = f.gerencia ? equipos.filter((e) => gerenciaDe(e) === f.gerencia) : [];
  const totalArea = equiposDelArea.length;
  const idsSel = equiposDelArea.filter((e) => sel[e.id]).map((e) => e.id);
  const nSel = idsSel.length;
  const nHechas = JORNADA_CHECKLIST.filter((t) => checks[t]).length;

  const elegirArea = (e) => { setF({ ...f, gerencia: e.target.value }); setSel({}); };
  const toggleEq = (id) => setSel((s) => ({ ...s, [id]: !s[id] }));
  const marcarTodos = () => { const o = {}; equiposDelArea.forEach((e) => (o[e.id] = true)); setSel(o); };
  const marcarNinguno = () => setSel({});
  const toggleTarea = (t) => setChecks((c) => ({ ...c, [t]: !c[t] }));

  const agregarFotos = (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => setFotos((fs) => [...fs, { nombre: file.name, url: ev.target.result }]);
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };
  const quitarFoto = (i) => setFotos((fs) => fs.filter((_, k) => k !== i));

  const editando = jornadas.find((x) => x.id === editId) || null;
  const listo = editId ? (f.gerencia && f.fechaInicio) : (f.gerencia && f.fechaInicio && nSel > 0);

  /* desglose por tipo Y por capacidad */
  const calcDesglose = (lista) => {
    const dt = {}, dc = {};
    lista.forEach((e) => {
      dt[e.tipo] = (dt[e.tipo] || 0) + 1;
      const cap = normCap(e.capacidad);
      dc[cap] = (dc[cap] || 0) + 1;
    });
    return {
      tipo: Object.entries(dt).map(([tipo, n]) => ({ tipo, n })),
      cap: Object.entries(dc).map(([capacidad, n]) => ({ capacidad, n })).sort((a, b) => b.n - a.n),
      ids: lista.map((e) => e.id),
    };
  };

  const cargarParaEditar = (j) => {
    setEditId(j.id);
    setF({ gerencia: j.gerencia, fechaInicio: j.fechaInicio, fechaFin: j.fechaFin || j.fechaInicio, tecnico: j.tecnico || "", nota: j.nota || "" });
    /* pre-marcar los equipos de la jornada: por ids guardados; si es antigua sin ids, por fecha del último preventivo */
    let ids = (j.desglose && !Array.isArray(j.desglose) && j.desglose.ids) || j.equiposIds || null;
    if (!ids || !ids.length) {
      const fj = j.fechaFin || j.fechaInicio;
      ids = equipos.filter((e) => gerenciaDe(e) === j.gerencia && e.ultimoPrev === fj).map((e) => e.id);
    }
    const selInit = {}; (ids || []).forEach((id) => { selInit[id] = true; });
    setSel(selInit); setChecks({}); setFotos([]);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const cancelarEdicion = () => { setEditId(null); setSel({}); setChecks({}); setF({ gerencia: "", fechaInicio: hoy(), fechaFin: hoy(), tecnico: "", nota: "" }); };

  const guardar = () => {
    if (!listo) return;
    const atendidos = equiposDelArea.filter((e) => sel[e.id]);
    if (editId) {
      /* EDICIÓN: solo actualiza los datos de la jornada; NO regenera preventivos (no afecta el análisis) */
      const base = editando || {};
      const hayNuevaSel = nSel > 0;
      onActualizar(editId, {
        gerencia: f.gerencia, fechaInicio: f.fechaInicio, fechaFin: f.fechaFin || f.fechaInicio,
        tecnico: f.tecnico.trim(), nota: f.nota.trim(),
        equiposAtendidos: hayNuevaSel ? nSel : base.equiposAtendidos,
        desglose: hayNuevaSel ? calcDesglose(atendidos) : base.desglose,
      });
      cancelarEdicion(); setFotos([]);
      return;
    }
    const tareas = JORNADA_CHECKLIST.filter((t) => checks[t]);
    onRegistrar({
      gerencia: f.gerencia, fechaInicio: f.fechaInicio, fechaFin: f.fechaFin || f.fechaInicio,
      equiposAtendidos: nSel, tecnico: f.tecnico.trim(), nota: f.nota.trim(),
      desglose: calcDesglose(atendidos),
      equiposIds: idsSel, tareas,
    });
    setSel({}); setChecks({}); setF({ ...f, nota: "" }); setFotos([]);
  };

  if (!equipos.length)
    return <p style={{ color: T.inkSoft }}>Primero carga tus equipos en la pestaña Equipos.</p>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <section style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: 16 }}>
        <h2 style={h2Style}>
          Registrar jornada de mantenimiento
          <Ayuda texto="Una jornada documenta el mantenimiento preventivo de un área que se atiende en uno o varios días (como los informes del área). Selecciona el área, el rango de fechas, marca los equipos que se atendieron y el checklist de tareas realizadas. Al guardar, se genera un preventivo individual por cada equipo marcado (con su checklist), de modo que la jornada también alimenta el historial y los indicadores del estudio. Las fotos son solo para el informe del momento y no se guardan en la nube." />
        </h2>
        {editId && (
          <div style={{ marginTop: 10, padding: "8px 12px", background: "var(--c-warnbg,#FFF7E0)", border: `1.5px solid ${T.orange}`, borderRadius: 8, fontFamily: mono, fontSize: 13 }}>
            Editando la jornada de <strong>{editando ? editando.gerencia : ""}</strong>. Los equipos aparecen marcados como se registraron; quita o agrega los que necesites y pulsa «Actualizar jornada».
          </div>
        )}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 8 }}>
          <Field label="Área / Gerencia" ancho={220}>
            <select style={inputStyle} value={f.gerencia} onChange={elegirArea}>
              <option value="">Selecciona el área…</option>
              {gerencias.map((g) => {
                const n = equipos.filter((x) => gerenciaDe(x) === g).length;
                return <option key={g} value={g}>{g} ({n} equipos)</option>;
              })}
            </select>
          </Field>
          <Field label="Fecha inicio">
            <input style={inputStyle} type="date" value={f.fechaInicio} onChange={set("fechaInicio")} />
          </Field>
          <Field label="Fecha fin">
            <input style={inputStyle} type="date" value={f.fechaFin} onChange={set("fechaFin")} />
          </Field>
          <Field label="Técnico / cuadrilla">
            <input style={inputStyle} value={f.tecnico} onChange={set("tecnico")} placeholder="Empresa TITAN / J. Pérez" />
          </Field>
          <Field label="Observaciones (opcional)" ancho={240}>
            <input style={inputStyle} value={f.nota} onChange={set("nota")} placeholder="Sin novedades" />
          </Field>
        </div>

        {f.gerencia && totalArea > 0 && (
          <div style={{ marginTop: 14, padding: "12px 14px", background: "var(--c-inpbg,#FAFBFC)", border: `1.5px solid ${T.line}`, borderRadius: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
              <strong style={{ fontFamily: display, fontSize: 15, textTransform: "uppercase", color: T.inkSoft }}>Equipos atendidos ({nSel} / {totalArea})</strong>
              <span style={{ display: "flex", gap: 6 }}>
                <button style={btnGhost(T.steel)} onClick={marcarTodos}>Todos</button>
                <button style={btnGhost(T.inkSoft)} onClick={marcarNinguno}>Ninguno</button>
              </span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 4, marginTop: 8, maxHeight: 300, overflowY: "auto" }}>
              {equiposDelArea.map((e) => (
                <label key={e.id} style={{ display: "flex", gap: 8, alignItems: "flex-start", padding: "5px 6px", borderRadius: 6, cursor: "pointer", fontSize: 13, background: sel[e.id] ? "rgba(46,125,50,0.08)" : "transparent" }}>
                  <input type="checkbox" checked={!!sel[e.id]} onChange={() => toggleEq(e.id)} style={{ width: 16, height: 16, accentColor: T.ok, flexShrink: 0, marginTop: 2 }} />
                  <span style={{ lineHeight: 1.35 }}><strong style={{ fontFamily: mono }}>{e.nombre}</strong> · {e.ubicacion}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {nSel > 0 && (
          <div style={{ marginTop: 14, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: 14, background: "var(--c-inpbg,#FAFBFC)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
              <strong style={{ fontFamily: display, fontSize: 16, textTransform: "uppercase" }}>Checklist de la jornada</strong>
              <span style={{ fontFamily: mono, fontSize: 13, color: nHechas === JORNADA_CHECKLIST.length ? T.ok : T.inkSoft }}>{nHechas} / {JORNADA_CHECKLIST.length} tareas</span>
            </div>
            {JORNADA_CHECKLIST.map((t) => (
              <label key={t} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "6px 0", borderBottom: `1px solid ${T.line}`, cursor: "pointer", fontSize: 14 }}>
                <input type="checkbox" checked={!!checks[t]} onChange={() => toggleTarea(t)} style={{ width: 17, height: 17, marginTop: 2, accentColor: T.ok, flexShrink: 0 }} />
                <span style={{ color: checks[t] ? T.ink : T.inkSoft }}>{t}</span>
              </label>
            ))}
            <p style={{ fontSize: 12, color: T.inkSoft, margin: "8px 0 0" }}>Las tareas marcadas se guardan como el preventivo de cada equipo atendido, quedando en su historial como evidencia y alimentando los indicadores del estudio.</p>
          </div>
        )}

        <div style={{ marginTop: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <strong style={{ fontFamily: display, fontSize: 15, textTransform: "uppercase", color: T.inkSoft }}>Evidencias fotográficas</strong>
            <Ayuda texto="Adjunta fotos del trabajo realizado para tenerlas a la vista al armar el informe. No se almacenan en la nube: son temporales de esta sesión." />
          </div>
          <label style={{ ...btnGhost(T.steel), display: "inline-block", marginTop: 8, cursor: "pointer" }}>
            + Añadir fotos
            <input type="file" accept="image/*" multiple onChange={agregarFotos} style={{ display: "none" }} />
          </label>
          {fotos.length > 0 && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))", gap: 8, marginTop: 10 }}>
              {fotos.map((foto, i) => (
                <div key={i} style={{ position: "relative", borderRadius: 6, overflow: "hidden", border: `1.5px solid ${T.line}` }}>
                  <img src={foto.url} alt={foto.nombre} style={{ width: "100%", height: 90, objectFit: "cover", display: "block" }} />
                  <button onClick={() => quitarFoto(i)} style={{ position: "absolute", top: 3, right: 3, background: "rgba(193,39,45,0.9)", color: "#fff", border: "none", borderRadius: 4, width: 22, height: 22, cursor: "pointer", fontFamily: mono, fontSize: 13, lineHeight: 1 }}>×</button>
                </div>
              ))}
            </div>
          )}
          {fotos.length > 0 && <p style={{ fontSize: 12, color: T.inkSoft, margin: "6px 0 0" }}>{fotos.length} foto{fotos.length === 1 ? "" : "s"} cargada{fotos.length === 1 ? "" : "s"} (temporal, no se guarda).</p>}
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginTop: 16 }}>
          <button style={{ ...btn(T.orange), opacity: listo ? 1 : 0.5 }} disabled={!listo} onClick={guardar}>
            {editId ? "Actualizar jornada" : "Guardar jornada"}
          </button>
          {editId && <button style={btnGhost(T.inkSoft)} onClick={cancelarEdicion}>Cancelar edición</button>}
        </div>
      </section>

      <section>
        <h2 style={h2Style}>Jornadas registradas</h2>
        {!jornadas.length ? (
          <p style={{ color: T.inkSoft }}>Aún no hay jornadas registradas. Documenta la primera arriba.</p>
        ) : (
          jornadas.map((j) => (
            <div key={j.id} style={{ display: "flex", background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, marginBottom: 10, overflow: "hidden" }}>
              <Franja color={T.ok} />
              <div style={{ padding: "12px 16px", flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 8 }}>
                  <strong style={{ fontFamily: display, fontSize: 19, textTransform: "uppercase" }}>{j.gerencia}</strong>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ fontFamily: mono, fontSize: 13, color: T.ok, fontWeight: 600 }}>{j.equiposAtendidos} equipo{j.equiposAtendidos === 1 ? "" : "s"}</span>
                    {onActualizar && (
                      <button onClick={() => cargarParaEditar(j)} title="Editar jornada" style={{ background: "none", border: "none", cursor: "pointer", color: T.steel, fontFamily: mono, fontSize: 12.5, fontWeight: 600, padding: "2px 6px" }}>Editar</button>
                    )}
                    {onEliminar && (
                      <button
                        onClick={() => onEliminar(j.id)}
                        title="Eliminar jornada"
                        style={{ background: "none", border: "none", cursor: "pointer", color: T.danger, fontFamily: mono, fontSize: 12.5, fontWeight: 600, padding: "2px 6px" }}
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                </div>
                <div style={{ fontFamily: mono, fontSize: 13, color: T.inkSoft, marginTop: 2 }}>
                  Del {j.fechaInicio} al {j.fechaFin}{j.tecnico ? ` · ${j.tecnico}` : ""}
                </div>
                {(() => {
                  const dg = j.desglose;
                  const tipos = Array.isArray(dg) ? dg : (dg && dg.tipo) || [];
                  const caps = mergeCap((dg && !Array.isArray(dg) && dg.cap) || []);
                  if (!tipos.length && !caps.length) return null;
                  return (
                    <>
                      {tipos.length > 0 && (
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
                          {tipos.map((d) => (
                            <span key={d.tipo} style={{ fontFamily: mono, fontSize: 11.5, padding: "2px 9px", borderRadius: 6, background: T.bg, border: `1px solid ${T.line}` }}>{d.tipo}: {d.n}</span>
                          ))}
                        </div>
                      )}
                      {caps.length > 0 && (
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
                          {caps.map((c) => (
                            <span key={c.capacidad} style={{ fontFamily: mono, fontSize: 11.5, padding: "2px 9px", borderRadius: 6, background: "var(--c-soft,#EAF3FA)", border: `1px solid ${T.line}` }}>{c.n} de {c.capacidad}</span>
                          ))}
                        </div>
                      )}
                    </>
                  );
                })()}
                {j.nota && <div style={{ fontSize: 13, color: T.inkSoft, marginTop: 6 }}>{j.nota}</div>}
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

/* ============================================================ DIARIO · qué se hizo cada día (reporte para el jefe) */
function Diario({ equipos, atenciones, lecturas, jornadas, aires }) {
  const [dia, setDia] = useState(hoy());
  const fmtF = (s) => (s ? String(s).slice(0, 10).split("-").reverse().join("/") : "—");
  const nombreEq = (id) => { const e = equipos.find((x) => x.id === id); return e ? e.nombre : "Equipo no encontrado"; };
  const areaEq = (id) => { const e = equipos.find((x) => x.id === id); return e ? gerenciaDe(e) : ""; };
  const mover = (n) => { const d = new Date(dia + "T00:00:00"); d.setDate(d.getDate() + n); setDia(d.toISOString().slice(0, 10)); };
  const nombreDia = (() => { try { return new Date(dia + "T00:00:00").toLocaleDateString("es-VE", { weekday: "long", day: "numeric", month: "long", year: "numeric" }); } catch (e) { return fmtF(dia); } })();

  const ese = (f) => String(f || "").slice(0, 10) === dia;
  const preventivos = atenciones.filter((a) => a.tipo === "preventiva" && ese(a.fecha));
  const correctivos = atenciones.filter((a) => a.tipo === "correctiva" && ese(a.fecha));
  const lect = lecturas.filter((l) => ese(l.fecha));
  const jorn = jornadas.filter((j) => { const ini = String(j.fechaInicio || "").slice(0, 10); const fin = String(j.fechaFin || j.fechaInicio || "").slice(0, 10); return ini && dia >= ini && dia <= fin; });
  const instal = aires.filter((a) => ese(a.fechaMontaje));
  const total = preventivos.length + correctivos.length + lect.length + jorn.length + instal.length;

  const Tarjeta = ({ color, children }) => (
    <div style={{ display: "flex", background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, marginBottom: 8, overflow: "hidden" }}>
      <Franja color={color} />
      <div style={{ padding: "10px 14px", flex: 1 }}>{children}</div>
    </div>
  );
  const Grupo = ({ titulo, color, n, children }) => (n === 0 ? null : (
    <section style={{ marginBottom: 18 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <h3 style={{ fontFamily: display, fontSize: 18, textTransform: "uppercase", letterSpacing: "0.03em", margin: 0, color: T.ink }}>{titulo}</h3>
        <span style={{ fontFamily: mono, fontSize: 12, fontWeight: 700, color: "#fff", background: color, borderRadius: 20, padding: "1px 9px" }}>{n}</span>
      </div>
      {children}
    </section>
  ));

  return (
    <div>
      <section style={{ marginBottom: 18 }}>
        <h2 style={h2Style}>Diario de actividades</h2>
        <p style={{ color: T.inkSoft, fontSize: 13.5, margin: "0 0 12px", maxWidth: 640, lineHeight: 1.5 }}>
          Escoge una fecha y verás todo lo que se hizo ese día: mantenimientos preventivos y correctivos, jornadas, lecturas de temperatura y equipos instalados. Sirve para responder al instante cuando pregunten qué se atendió un día en específico.
        </p>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <button style={btnGhost(T.steel)} onClick={() => mover(-1)}>◀ Día anterior</button>
          <input style={{ ...inputStyle, width: "auto" }} type="date" value={dia} max={hoy()} onChange={(e) => setDia(e.target.value)} />
          <button style={btnGhost(T.steel)} onClick={() => mover(1)} disabled={dia >= hoy()}>Día siguiente ▶</button>
          <button style={btnGhost(T.orange)} onClick={() => setDia(hoy())}>Hoy</button>
        </div>
        <div style={{ marginTop: 12, padding: "10px 14px", background: T.bg, border: `1.5px solid ${T.line}`, borderRadius: 8 }}>
          <div style={{ fontFamily: display, fontSize: 20, textTransform: "capitalize", color: T.ink }}>{nombreDia}</div>
          <div style={{ fontFamily: mono, fontSize: 13, color: total ? T.ok : T.inkSoft, marginTop: 2 }}>
            {total ? `${total} actividad${total === 1 ? "" : "es"} registrada${total === 1 ? "" : "s"}` : "Sin actividades registradas ese día"}
            {total ? ` · ${preventivos.length} prev · ${correctivos.length} corr · ${jorn.length} jorn · ${lect.length} lect · ${instal.length} instal` : ""}
          </div>
        </div>
      </section>

      {total === 0 && (
        <p style={{ color: T.inkSoft, fontSize: 14 }}>No hay nada registrado para esta fecha. Prueba con otro día usando las flechas o el calendario.</p>
      )}

      <Grupo titulo="Mantenimientos preventivos" color={T.ok} n={preventivos.length}>
        {preventivos.map((a) => (
          <Tarjeta key={a.id} color={T.ok}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
              <strong style={{ fontFamily: mono, fontSize: 14 }}>{nombreEq(a.equipoId)}</strong>
              <span style={{ fontFamily: mono, fontSize: 12.5, color: T.inkSoft }}>{a.tecnico || "Sin técnico"}</span>
            </div>
            <div style={{ fontSize: 12.5, color: T.inkSoft, marginTop: 2 }}>{areaEq(a.equipoId)}</div>
            {a.tareas && a.tareas.length > 0 && (
              <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginTop: 6 }}>
                {a.tareas.map((t, i) => (<span key={i} style={{ fontSize: 11.5, padding: "2px 8px", borderRadius: 6, background: T.bg, border: `1px solid ${T.line}`, color: T.ink }}>{t}</span>))}
              </div>
            )}
            {a.kgGas > 0 && <div style={{ fontSize: 12.5, color: T.inkSoft, marginTop: 5 }}>Refrigerante cargado: {a.kgGas} kg</div>}
            {a.nota && <div style={{ fontSize: 12.5, color: T.inkSoft, marginTop: 5 }}>{a.nota}</div>}
          </Tarjeta>
        ))}
      </Grupo>

      <Grupo titulo="Mantenimientos correctivos / fallas" color={T.danger} n={correctivos.length}>
        {correctivos.map((a) => (
          <Tarjeta key={a.id} color={T.danger}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
              <strong style={{ fontFamily: mono, fontSize: 14 }}>{nombreEq(a.equipoId)}</strong>
              <span style={{ fontFamily: mono, fontSize: 12.5, color: T.inkSoft }}>{a.tecnico || "Sin técnico"}</span>
            </div>
            <div style={{ fontSize: 12.5, color: T.inkSoft, marginTop: 2 }}>{areaEq(a.equipoId)}</div>
            {a.causa && <div style={{ fontSize: 13, color: T.danger, fontWeight: 600, marginTop: 5 }}>Causa: {a.causa}</div>}
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", fontSize: 12.5, color: T.inkSoft, marginTop: 4 }}>
              {a.horasFuera > 0 && <span>Horas fuera de servicio: {a.horasFuera} h</span>}
              {a.kgGas > 0 && <span>Refrigerante: {a.kgGas} kg</span>}
              {a.presion > 0 && <span>Presión: {a.presion} psi</span>}
            </div>
            {a.nota && <div style={{ fontSize: 12.5, color: T.inkSoft, marginTop: 5 }}>{a.nota}</div>}
          </Tarjeta>
        ))}
      </Grupo>

      <Grupo titulo="Jornadas" color={T.orange} n={jorn.length}>
        {jorn.map((j) => (
          <Tarjeta key={j.id} color={T.orange}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
              <strong style={{ fontFamily: display, fontSize: 17, textTransform: "uppercase" }}>{j.gerencia}</strong>
              <span style={{ fontFamily: mono, fontSize: 12.5, color: T.inkSoft }}>{j.tecnico || ""}</span>
            </div>
            <div style={{ fontFamily: mono, fontSize: 12.5, color: T.inkSoft, marginTop: 2 }}>
              {j.equiposAtendidos ? `${j.equiposAtendidos} equipo${j.equiposAtendidos === 1 ? "" : "s"} · ` : ""}del {fmtF(j.fechaInicio)} al {fmtF(j.fechaFin)}
            </div>
            {j.nota && <div style={{ fontSize: 12.5, color: T.inkSoft, marginTop: 5 }}>{j.nota}</div>}
          </Tarjeta>
        ))}
      </Grupo>

      <Grupo titulo="Lecturas de temperatura" color={T.steel} n={lect.length}>
        {lect.map((l) => (
          <Tarjeta key={l.id} color={l.fuera ? T.danger : T.steel}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
              <strong style={{ fontFamily: mono, fontSize: 14 }}>{nombreEq(l.equipoId)}</strong>
              <span style={{ fontFamily: mono, fontSize: 14, fontWeight: 700, color: l.fuera ? T.danger : T.ok }}>{l.valor} {uMed}{l.fuera ? " · FUERA DE RANGO" : ""}</span>
            </div>
            <div style={{ fontSize: 12.5, color: T.inkSoft, marginTop: 2 }}>{areaEq(l.equipoId)}{l.tecnico ? ` · ${l.tecnico}` : ""}</div>
          </Tarjeta>
        ))}
      </Grupo>

      <Grupo titulo="Equipos instalados" color={T.frio} n={instal.length}>
        {instal.map((a) => (
          <Tarjeta key={a.id} color={T.frio}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
              <strong style={{ fontFamily: mono, fontSize: 14 }}>{a.lugar}</strong>
              <span style={{ fontFamily: mono, fontSize: 12.5, color: T.inkSoft }}>{a.tipo}{a.capacidad ? ` · ${a.capacidad}` : ""}</span>
            </div>
            {(a.marca || a.codigoVisco) && <div style={{ fontSize: 12.5, color: T.inkSoft, marginTop: 2 }}>{a.marca}{a.codigoVisco ? ` · ${a.codigoVisco}` : ""}</div>}
            {a.nota && <div style={{ fontSize: 12.5, color: T.inkSoft, marginTop: 5 }}>{a.nota}</div>}
          </Tarjeta>
        ))}
      </Grupo>
    </div>
  );
}

/* ============================================================ AIRES MONTADOS (instalaciones nuevas · inventario VISCO) */
const TIPOS_AIRE = ["Split", "A/A ventana", "Central / compacto", "Otro"];
const fmtFecha = (s) => (s ? String(s).slice(0, 10).split("-").reverse().join("/") : "—");

function AiresMontados({ aires, onRegistrar, onEliminar, onAlPlan, onActualizar }) {
  const [f, setF] = useState({ lugar: "", marca: "", tipo: "Split", capacidad: "", fechaMontaje: hoy(), serial: "", codigoVisco: "", nota: "" });
  const [busca, setBusca] = useState("");
  const [editId, setEditId] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const listo = f.lugar.trim() && f.fechaMontaje;
  const cargarParaEditar = (a) => {
    setEditId(a.id);
    setF({ lugar: a.lugar || "", marca: a.marca || "", tipo: a.tipo || "Split", capacidad: a.capacidad || "", fechaMontaje: a.fechaMontaje || hoy(), serial: a.serial || "", codigoVisco: a.codigoVisco || "", nota: a.nota || "" });
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const cancelarEdicion = () => { setEditId(null); setF({ lugar: "", marca: "", tipo: "Split", capacidad: "", fechaMontaje: hoy(), serial: "", codigoVisco: "", nota: "" }); };
  const guardar = () => {
    if (!listo) return;
    const datos = { lugar: f.lugar.trim(), marca: f.marca.trim(), tipo: f.tipo, capacidad: f.capacidad.trim(), fechaMontaje: f.fechaMontaje, serial: f.serial.trim(), codigoVisco: f.codigoVisco.trim().toUpperCase(), nota: f.nota.trim() };
    if (editId) { onActualizar(editId, datos); cancelarEdicion(); return; }
    onRegistrar({ n: null, ...datos });
    setF({ ...f, lugar: "", marca: "", capacidad: "", serial: "", codigoVisco: "", nota: "" });
  };

  const todos = aires || [];
  const q = busca.trim().toLowerCase();
  const lista = todos.filter((a) => !q || [a.lugar, a.marca, a.serial, a.codigoVisco, a.capacidad, a.tipo].join(" ").toLowerCase().includes(q));
  const anio = new Date().getFullYear();
  const esteAnio = todos.filter((a) => String(a.fechaMontaje || "").startsWith(String(anio))).length;
  const porMarca = Object.values(todos.reduce((acc, a) => { const raw = String(a.marca || "").trim().replace(/\s+/g, " "); const k = raw ? raw.toLowerCase() : "__sin__"; const lindo = raw ? raw.toLowerCase().replace(/(^|[\s\-\/])([a-záéíóúñ])/g, (m0, p1, c) => p1 + c.toUpperCase()) : "Sin marca"; if (!acc[k]) acc[k] = [lindo, 0]; acc[k][1] += 1; return acc; }, {})).sort((x, y) => y[1] - x[1]);
  const porTipo = Object.entries(todos.reduce((acc, a) => { acc[a.tipo || "Otro"] = (acc[a.tipo || "Otro"] || 0) + 1; return acc; }, {}));
  const chip = { fontFamily: mono, fontSize: 12, padding: "3px 10px", borderRadius: 6, background: T.bg, border: `1px solid ${T.line}` };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* resumen */}
      <section style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: 16 }}>
        <h2 style={h2Style}>
          Equipos instalados
          <Ayuda texto="Registro de los equipos de aire acondicionado instalados por la sección, con su código VISCO, marca, capacidad, fecha y lugar de instalación. Es un inventario aparte del plan de mantenimiento preventivo: cuando un equipo instalado deba entrar al plan, usa el botón «Al plan de mantenimiento» de su tarjeta y se crea su ficha en Equipos." />
        </h2>
        <div style={{ display: "flex", gap: 24, flexWrap: "wrap", marginTop: 6 }}>
          <Dato etiqueta="Total instalados" valor={todos.length} />
          <Dato etiqueta={`Instalados en ${anio}`} valor={esteAnio} color={T.frio} />
          <Dato etiqueta="Con código VISCO" valor={todos.filter((a) => a.codigoVisco).length} />
        </div>
        {(porTipo.length > 0 || porMarca.length > 0) && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10 }}>
            {porTipo.map(([t, n]) => <span key={"t" + t} style={chip}>{t}: {n}</span>)}
            {porMarca.map(([m, n]) => <span key={"m" + m} style={{ ...chip, background: "var(--c-warnbg,#FFF7E0)" }}>{m}: {n}</span>)}
          </div>
        )}
      </section>

      {/* registrar nuevo */}
      <section style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: 16 }}>
        <h2 style={h2Style}>{editId ? "Editar equipo instalado" : "Registrar equipo instalado"}</h2>
        {editId && (
          <div style={{ marginTop: 8, padding: "8px 12px", background: "var(--c-warnbg,#FFF7E0)", border: `1.5px solid ${T.orange}`, borderRadius: 8, fontFamily: mono, fontSize: 13 }}>
            Editando el equipo instalado en <strong>{f.lugar || "—"}</strong>. Modifica los datos y pulsa «Actualizar equipo instalado».
          </div>
        )}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 8 }}>
          <Field label="Lugar de instalación" ancho={240}>
            <input style={inputStyle} value={f.lugar} onChange={set("lugar")} placeholder="HOSPITAL – BANCO DE SANGRE" />
          </Field>
          <Field label="Marca">
            <input style={inputStyle} value={f.marca} onChange={set("marca")} placeholder="Hyundai" />
          </Field>
          <Field label="Tipo">
            <select style={inputStyle} value={f.tipo} onChange={set("tipo")}>
              {TIPOS_AIRE.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Capacidad">
            <input style={inputStyle} value={f.capacidad} onChange={set("capacidad")} placeholder="24000 BTU / 5 TR" />
          </Field>
          <Field label="Fecha de instalación">
            <input style={inputStyle} type="date" value={f.fechaMontaje} onChange={set("fechaMontaje")} />
          </Field>
          <Field label="Código VISCO" ayuda="Código de inventario que la empresa asigna al condensador, por ejemplo VISCO-000018.">
            <input style={inputStyle} value={f.codigoVisco} onChange={set("codigoVisco")} placeholder="VISCO-000018" />
          </Field>
          <Field label="Serial condensador (opcional)" ancho={220}>
            <input style={inputStyle} value={f.serial} onChange={set("serial")} placeholder="540L610470241230120044" />
          </Field>
          <Field label="Observaciones (opcional)" ancho={220}>
            <input style={inputStyle} value={f.nota} onChange={set("nota")} placeholder="Reemplazo del equipo anterior" />
          </Field>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginTop: 16 }}>
          <button style={{ ...btn(T.orange), opacity: listo ? 1 : 0.5 }} disabled={!listo} onClick={guardar}>
            {editId ? "Actualizar equipo instalado" : "Guardar equipo instalado"}
          </button>
          {editId && <button style={btnGhost(T.inkSoft)} onClick={cancelarEdicion}>Cancelar edición</button>}
        </div>
      </section>

      {/* listado */}
      <section>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <h2 style={h2Style}>Inventario de equipos instalados ({lista.length})</h2>
          <input style={{ ...inputStyle, width: 260 }} value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por lugar, VISCO, marca…" />
        </div>
        {!todos.length ? (
          <p style={{ color: T.inkSoft }}>Aún no hay equipos instalados registrados. Carga el inventario VISCO (SQL) o registra el primero arriba.</p>
        ) : !lista.length ? (
          <p style={{ color: T.inkSoft }}>Ningún equipo coincide con la búsqueda.</p>
        ) : (
          lista.map((a) => (
            <div key={a.id} style={{ display: "flex", background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, marginBottom: 10, overflow: "hidden" }}>
              <Franja color={T.frio} />
              <div style={{ padding: "12px 16px", flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 8 }}>
                  <strong style={{ fontFamily: display, fontSize: 19, textTransform: "uppercase" }}>{a.lugar}</strong>
                  <span style={{ fontFamily: mono, fontSize: 13, color: T.frio, fontWeight: 700 }}>{a.codigoVisco || "sin código VISCO"}</span>
                </div>
                <div style={{ fontFamily: mono, fontSize: 13, color: T.inkSoft, marginTop: 2 }}>
                  {[a.tipo, a.capacidad, a.marca].filter(Boolean).join(" · ")} · Instalado el {fmtFecha(a.fechaMontaje)}
                </div>
                {a.serial && a.serial !== a.codigoVisco && (
                  <div style={{ fontFamily: mono, fontSize: 11.5, color: T.inkSoft, marginTop: 4, wordBreak: "break-all" }}>S/N {a.serial}</div>
                )}
                {a.nota && <div style={{ fontSize: 13, color: T.inkSoft, marginTop: 6 }}>{a.nota}</div>}
                <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                  <button style={btnGhost(T.steel)} onClick={() => onAlPlan(a)}>→ Al plan de mantenimiento</button>
                  {onActualizar && <button style={btnGhost(T.frio)} onClick={() => cargarParaEditar(a)}>Editar</button>}
                  <button style={btnGhost(T.danger)} onClick={() => onEliminar(a.id)}>Eliminar</button>
                </div>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

/* ============================================================ ESTADO DEL MANTENIMIENTO (análisis sin fallas) */
function EstadoMantenimiento({ equipos, atenciones, lecturas, jornadas }) {
  /* ---- cumplimiento del plan preventivo (foto de hoy) ---- */
  const conteo = { alDia: 0, planificar: 0, urgentes: 0, vencidos: 0 };
  equipos.forEach((e) => {
    const uso = estadoEquipo(e).uso;
    if (uso >= 1) conteo.vencidos += 1;
    else if (uso >= 0.9) conteo.urgentes += 1;
    else if (uso >= 0.75) conteo.planificar += 1;
    else conteo.alDia += 1;
  });
  const total = equipos.length;
  const cumplimiento = total ? (total - conteo.vencidos) / total : 0;
  const colorCumpl = cumplimiento >= 0.95 ? T.ok : cumplimiento >= 0.85 ? "#9A7503" : T.danger;
  const segmentos = [
    ["Al día", conteo.alDia, T.ok],
    ["Por planificar", conteo.planificar, T.warn],
    ["Urgentes", conteo.urgentes, T.danger],
    ["Vencidos", conteo.vencidos, "#6E0F14"],
  ];

  /* ---- trabajo preventivo realizado (acumulado) ---- */
  const nPrevInd = atenciones.filter((a) => a.tipo === "preventiva").length;
  const nJornadas = (jornadas || []).length;
  const equiposCubiertos = (jornadas || []).reduce((s, j) => s + (+j.equiposAtendidos || 0), 0);
  const nLecturas = lecturas.length;
  const nLectFuera = lecturas.filter((l) => l.fuera).length;

  /* ---- composición del parque ---- */
  const porTipo = {};
  const porCrit = { A: 0, B: 0, C: 0 };
  const areas = new Set();
  equipos.forEach((e) => {
    porTipo[e.tipo] = (porTipo[e.tipo] || 0) + 1;
    porCrit[e.criticidad] = (porCrit[e.criticidad] || 0) + 1;
    areas.add(gerenciaDe(e));
  });

  /* ---- áreas con menor cumplimiento ---- */
  const porArea = {};
  equipos.forEach((e) => {
    const g = gerenciaDe(e);
    if (!porArea[g]) porArea[g] = { total: 0, enPlazo: 0 };
    porArea[g].total += 1;
    if (estadoEquipo(e).uso < 1) porArea[g].enPlazo += 1;
  });
  const ranking = Object.entries(porArea)
    .map(([g, v]) => ({ g, ...v, pct: v.total ? v.enPlazo / v.total : 0 }))
    .sort((a, b) => a.pct - b.pct || b.total - a.total);
  const peores = ranking.filter((r) => r.pct < 1).slice(0, 8);

  /* ---- antigüedad (solo si hay años registrados) ---- */
  const conAnio = equipos.map((e) => +e.anio).filter((a) => a > 1950);
  const anioActual = new Date().getFullYear();
  const edades = conAnio.map((a) => anioActual - a);
  const viejos = edades.filter((d) => d >= 15).length;
  const edadProm = edades.length ? edades.reduce((s, d) => s + d, 0) / edades.length : null;

  const ChipDato = ({ texto, color }) => (
    <span style={{ fontFamily: mono, fontSize: 12.5, padding: "4px 12px", borderRadius: 6, background: T.bg, border: `1.5px solid ${T.line}`, color: color || T.ink }}>{texto}</span>
  );

  return (
    <section style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: 16 }}>
      <h2 style={h2Style}>
        Estado del mantenimiento
        <Ayuda texto="La foto general del parque HOY, independiente de las fallas: cuántos equipos están al día con su preventivo, cuánto trabajo preventivo se ha ejecutado, cómo se compone el inventario y qué áreas necesitan atención. Si aquí todo está verde y abajo no hay fallas, el área está haciendo su trabajo — y este panel lo demuestra." />
      </h2>

      {/* cumplimiento del plan */}
      <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", marginTop: 4 }}>
        <div>
          <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em", color: T.inkSoft }}>Cumplimiento del plan preventivo</div>
          <div style={{ fontFamily: mono, fontSize: 34, fontWeight: 700, color: colorCumpl, lineHeight: 1.1 }}>{(cumplimiento * 100).toFixed(1)} %</div>
          <div style={{ fontSize: 11.5, color: T.inkSoft }}>equipos dentro de su plazo de preventivo</div>
        </div>
        <div style={{ flex: 1, minWidth: 240 }}>
          <div style={{ display: "flex", height: 20, borderRadius: 6, overflow: "hidden", border: `1px solid ${T.line}` }}>
            {segmentos.map(([lbl, n, color]) => n > 0 && (
              <div key={lbl} title={`${lbl}: ${n}`} style={{ width: `${(n / total) * 100}%`, background: color }} />
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 8 }}>
            {segmentos.map(([lbl, n, color]) => (
              <span key={lbl} style={{ display: "inline-flex", alignItems: "center", gap: 5, fontFamily: mono, fontSize: 12, color: T.inkSoft }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: color, display: "inline-block" }} />
                {lbl}: <strong style={{ color: T.ink }}>{n}</strong>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* trabajo preventivo realizado */}
      <div style={{ marginTop: 16, borderTop: `1px solid ${T.line}`, paddingTop: 12 }}>
        <strong style={{ fontFamily: display, fontSize: 15, textTransform: "uppercase", color: T.inkSoft }}>Trabajo preventivo realizado</strong>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
          <ChipDato texto={`${nJornadas} jornada${nJornadas === 1 ? "" : "s"} de área`} color={nJornadas ? T.ok : T.inkSoft} />
          <ChipDato texto={`${equiposCubiertos} equipos cubiertos en jornadas`} color={equiposCubiertos ? T.ok : T.inkSoft} />
          <ChipDato texto={`${nPrevInd} preventivo${nPrevInd === 1 ? "" : "s"} individual${nPrevInd === 1 ? "" : "es"}`} />
          <ChipDato texto={`${nLecturas} lectura${nLecturas === 1 ? "" : "s"} de temperatura`} />
          {nLecturas > 0 && <ChipDato texto={`${nLectFuera} fuera de rango`} color={nLectFuera ? T.danger : T.ok} />}
        </div>
      </div>

      {/* composicion del parque */}
      <div style={{ marginTop: 14, borderTop: `1px solid ${T.line}`, paddingTop: 12 }}>
        <strong style={{ fontFamily: display, fontSize: 15, textTransform: "uppercase", color: T.inkSoft }}>Composición del parque</strong>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
          <ChipDato texto={`${total} equipos`} />
          <ChipDato texto={`${areas.size} áreas`} />
          <ChipDato texto={`Crit. A: ${porCrit.A}`} color={T.danger} />
          <ChipDato texto={`Crit. B: ${porCrit.B}`} />
          <ChipDato texto={`Crit. C: ${porCrit.C}`} />
          {Object.entries(porTipo).sort((a, b) => b[1] - a[1]).map(([t, n]) => (
            <ChipDato key={t} texto={`${t}: ${n}`} />
          ))}
        </div>
        {edades.length > 0 && (
          <p style={{ fontSize: 12.5, color: T.inkSoft, margin: "8px 0 0" }}>
            Antigüedad (de {edades.length} con año registrado): promedio {fmt(edadProm)} años · <strong style={{ color: viejos ? "#9A7503" : T.ink }}>{viejos}</strong> con 15+ años de servicio (candidatos a evaluación de reemplazo).
          </p>
        )}
      </div>

      {/* areas con menor cumplimiento */}
      {peores.length > 0 && (
        <div style={{ marginTop: 14, borderTop: `1px solid ${T.line}`, paddingTop: 12 }}>
          <strong style={{ fontFamily: display, fontSize: 15, textTransform: "uppercase", color: T.inkSoft }}>
            Áreas con preventivos vencidos
            <Ayuda texto="Áreas ordenadas de menor a mayor cumplimiento (equipos dentro de plazo sobre el total del área). Son las próximas jornadas a programar." />
          </strong>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
            {peores.map((r) => {
              const c = r.pct >= 0.95 ? T.ok : r.pct >= 0.85 ? T.warn : T.danger;
              return (
                <div key={r.g}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 2, gap: 8, flexWrap: "wrap" }}>
                    <span style={{ fontWeight: 600 }}>{r.g}</span>
                    <span style={{ fontFamily: mono, color: T.inkSoft }}>{r.enPlazo}/{r.total} en plazo · {(r.pct * 100).toFixed(0)} %</span>
                  </div>
                  <div style={{ height: 12, background: T.bg, borderRadius: 4, border: `1px solid ${T.line}` }}>
                    <div style={{ height: "100%", width: `${r.pct * 100}%`, background: c, borderRadius: 4, minWidth: 2 }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {peores.length === 0 && total > 0 && (
        <p style={{ fontSize: 13, color: T.ok, margin: "12px 0 0", fontWeight: 600 }}>✓ Todas las áreas tienen sus equipos dentro del plazo de preventivo.</p>
      )}
    </section>
  );
}

/* ============================================================ ANÁLISIS */
/* ===== Motor de reporte Mantta (autocontenido) ===== */
const MantaReporte=(function(){
// Motor del reporte Mantta: calculos + graficas SVG + HTML (PDF) + ExcelJS.
// Framework-agnostico: en el navegador ExcelJS viene del CDN (window.ExcelJS) y
// el SVG->PNG se hace con canvas; aqui en Node se inyectan via parametros.

const C = {
  carbon:"#0D1015", amber:"#FFB800", amber2:"#D49400",
  ok:"#16A34A", warn:"#F59E0B", danger:"#DC2626",
  gray:"#6B7280", light:"#F4F4F5", line:"#E5E7EB", white:"#FFFFFF", ink:"#141414",
  yellowbg:"#FFF7E6",
};
const esc = (s)=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const fmt = (n,d=0)=> (Number.isFinite(n)? n.toLocaleString("es-VE",{minimumFractionDigits:d,maximumFractionDigits:d}) : "—");

/* ================= CALCULOS ================= */
function computeReporte(ctx){
  const { area={}, corteISO, equipos=[], atenciones=[], jornadas=[], amefRows=null } = ctx;
  const corte = corteISO ? new Date(corteISO) : new Date();
  const usaRef = area.usaRefrigerante===undefined ? true : !!area.usaRefrigerante;
  const consNom = usaRef ? "Refrigerante" : (area.consumibleNombre||"Consumible");
  const consUni = usaRef ? "kg" : (area.consumibleUnidad||"u");
  const termino = area.termino || "equipo";

  const total = equipos.length;
  const critC = {A:{n:0,v:0},B:{n:0,v:0},C:{n:0,v:0}};
  const ubicV = {}; let venc=0; const vencEq={}; const atrasoEq={};
  for(const e of equipos){
    const cc = critC[e.criticidad]||(critC[e.criticidad]={n:0,v:0});
    cc.n++;
    const d = e.ultimoPrev ? Math.floor((corte - new Date(e.ultimoPrev))/86400000) : null;
    const isV = d!=null && +e.intervaloDias>0 && d > +e.intervaloDias;
    vencEq[e.id]=isV; atrasoEq[e.id]= isV ? (d - +e.intervaloDias) : 0;
    const g = e.gerencia||"(sin ubicacion)";
    const u = ubicV[g]||(ubicV[g]={inv:0,v:0}); u.inv++;
    if(isV){ venc++; cc.v++; u.v++; }
  }
  const aldia = total-venc, cumpl = total? aldia/total : 0;
  const ubicRank = Object.entries(ubicV).map(([u,d])=>({u,...d})).sort((a,b)=>b.v-a.v);
  const tipoC={}; for(const e of equipos) tipoC[e.tipo||"(sin tipo)"]=(tipoC[e.tipo||"(sin tipo)"]||0)+1;
  const tipoRank = Object.entries(tipoC).map(([t,n])=>({t,n})).sort((a,b)=>b.n-a.n);
  const consTipoC={}; for(const e of equipos){const t=e.refrigerante||"No determinado"; consTipoC[t]=(consTipoC[t]||0)+1;}
  const consTipoRank = Object.entries(consTipoC).map(([t,n])=>({t,n})).sort((a,b)=>b.n-a.n);

  const fallas = atenciones.filter(a=>a.tipo==="correctiva");
  const prevs  = atenciones.filter(a=>a.tipo==="preventiva");
  const n_fallas=fallas.length;
  const horas_tot = Math.round(fallas.reduce((s,a)=>s+(+a.horasFuera||0),0)*10)/10;
  const fechas = atenciones.map(a=>a.fecha).filter(Boolean).sort();
  const dias = fechas.length? Math.max(1, Math.ceil((corte - new Date(fechas[0]))/86400000)) : 1;
  const horasP = dias*24, nEq=total||1;
  const mttr = n_fallas? horas_tot/n_fallas : 0;
  const mtbf_h = n_fallas? Math.max(1, nEq*horasP - horas_tot)/n_fallas : 0;
  const disp = mtbf_h? mtbf_h/(mtbf_h+mttr) : 0;
  const mtbf_d = mtbf_h/24;
  const lambda = mtbf_h? 1/mtbf_h : 0;
  const R30 = lambda? Math.exp(-lambda*720) : 1;

  // pareto causas
  const cacc={}; for(const a of fallas){const c=a.causa||"(sin causa)"; const o=cacc[c]||(cacc[c]={n:0,h:0}); o.n++; o.h+=+a.horasFuera||0;}
  const cItems = Object.entries(cacc).map(([c,v])=>({causa:c,...v})).sort((a,b)=>b.h-a.h);
  const totH = cItems.reduce((s,x)=>s+x.h,0)||1; let ac=0;
  const pareto = cItems.map(x=>{ac+=x.h; return {...x, h:Math.round(x.h*10)/10, pct:x.h/totH, acum:ac/totH};});
  let corte80=0; for(let i=0;i<pareto.length;i++){corte80=i+1; if(pareto[i].acum>=0.8) break;}

  // fallas por mes
  const mesMap={};
  for(const a of fallas){const m=(a.fecha||"").slice(0,7); if(!m)continue; const o=mesMap[m]||(mesMap[m]={n:0,h:0,p:0}); o.n++; o.h+=+a.horasFuera||0;}
  for(const p of prevs){const m=(p.fecha||"").slice(0,7); if(!m)continue; const o=mesMap[m]||(mesMap[m]={n:0,h:0,p:0}); o.p++;}
  const MES=["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
  const mesData = Object.entries(mesMap).sort().map(([m,v])=>({lab:MES[+m.slice(5,7)-1]+" "+m.slice(2,4), n:v.n, h:Math.round(v.h*10)/10, p:v.p}));

  // fallas por ubicacion
  const ufMap={}; for(const a of fallas){const g=a._gerencia||"(sin ubicacion)"; const o=ufMap[g]||(ufMap[g]={n:0,h:0}); o.n++; o.h+=+a.horasFuera||0;}
  const ubicFail = Object.entries(ufMap).map(([u,v])=>({u,n:v.n,h:Math.round(v.h*10)/10})).sort((a,b)=>b.h-a.h);

  // top equipos
  const eMap={}; for(const a of fallas){const o=eMap[a.equipoId]||(eMap[a.equipoId]={n:0,h:0,nombre:a._nombre,ubic:a._gerencia}); o.n++; o.h+=+a.horasFuera||0;}
  const topEq = Object.entries(eMap).map(([id,v])=>{const opEq=Math.max(1,horasP-v.h); const mb=opEq/v.n/24; const mt=v.h/v.n; const dp=(opEq/v.n)/(opEq/v.n+mt);
    return {id,nombre:v.nombre,ubic:v.ubic,n:v.n,h:Math.round(v.h*10)/10,mtbf:Math.round(mb),mttr:Math.round(mt*10)/10,disp:dp};}).sort((a,b)=>b.n-a.n||b.h-a.h);
  const reinc = topEq.filter(e=>e.n>=2);

  // priorizacion por criticidad (matriz + confiabilidad por grupo + indice por equipo)
  const critW={A:5,B:3,C:1};
  const prio = equipos.map(e=>{const f=eMap[e.id]||{n:0,h:0}; const v=!!vencEq[e.id];
    const idx=(critW[e.criticidad]||1)*(f.n+1)*(1+(f.h||0)/24)*(v?1.3:1);
    return {id:e.id,nombre:e.nombre,ubic:e.gerencia||"(sin ubicacion)",crit:e.criticidad||"-",fallas:f.n,horas:Math.round((f.h||0)*10)/10,vencido:v,atraso:atrasoEq[e.id]||0,idx:Math.round(idx*10)/10};
  }).sort((a,b)=>b.idx-a.idx);
  const maxIdx = prio.length?Math.max(1,prio[0].idx):1;
  prio.forEach(p=>p.banda = p.idx>=0.5*maxIdx?"Alta":(p.idx>=0.2*maxIdx?"Media":"Baja"));
  const matriz = {A:[0,0,0],B:[0,0,0],C:[0,0,0]}; // columnas: 0 fallas, 1 falla, 2+
  for(const e of equipos){const n=(eMap[e.id]&&eMap[e.id].n)||0; const col=n>=2?2:n; (matriz[e.criticidad]||(matriz[e.criticidad]=[0,0,0]))[col]++;}
  const confByCrit = ["A","B","C"].map(c=>{const eqs=equipos.filter(e=>e.criticidad===c); const ids=new Set(eqs.map(e=>e.id));
    const fg=fallas.filter(a=>ids.has(a.equipoId)); const h=fg.reduce((s,a)=>s+(+a.horasFuera||0),0); const nf=fg.length; const opH=Math.max(1,eqs.length*horasP-h);
    return {c,nEq:eqs.length,fallas:nf,horas:Math.round(h*10)/10,mtbf:nf?Math.round(opH/nf/24):0,mttr:nf?Math.round(h/nf*10)/10:0,disp:nf?(opH/nf)/(opH/nf+h/nf):1};});

  // consumo
  const gMap={}; for(const a of atenciones){const kg=+a.kgGas||0; if(kg>0){const o=gMap[a.equipoId]||(gMap[a.equipoId]={kg:0,r:0,nombre:a._nombre,ubic:a._gerencia}); o.kg+=kg; o.r++;}}
  const consumo = Object.entries(gMap).map(([id,v])=>({id,nombre:v.nombre,ubic:v.ubic,kg:Math.round(v.kg*100)/100,recargas:v.r,susp:v.r>=2})).sort((a,b)=>b.kg-a.kg);
  const cons_tot = Math.round(consumo.reduce((s,x)=>s+x.kg,0)*10)/10;
  const susp = consumo.filter(c=>c.susp);
  const kg_susp = Math.round(susp.reduce((s,x)=>s+x.kg,0)*10)/10;

  // repuestos
  const rMap={}; for(const a of atenciones){for(const r of (a.repuestos||[])){const k=String(r).trim(); if(!k)continue; const o=rMap[k]||(rMap[k]={n:0,eq:new Set(),ult:""}); o.n++; o.eq.add(a.equipoId); if(!o.ult||String(a.fecha)>o.ult) o.ult=a.fecha;}}
  const repRank = Object.entries(rMap).map(([r,v])=>({r,n:v.n,eq:v.eq.size,ult:v.ult})).sort((a,b)=>b.n-a.n);

  // jornadas
  const jorn = jornadas.slice().sort((a,b)=>String(b.fechaInicio).localeCompare(String(a.fechaInicio))).map(j=>({
    nombre:(j.gerencia||"")+(j.fechaInicio?` (${j.fechaInicio.slice(8,10)}/${j.fechaInicio.slice(5,7)})`:""),
    ini:j.fechaInicio, fin:j.fechaFin, equipos:j.equiposAtendidos, tec:j.tecnico||"—",
    comp:(j.desgloseTipos||[]).slice(0,4).map(d=>`${d.tipo}: ${d.n}`).join(" · "),
  }));
  const equipos_atend = jornadas.reduce((s,j)=>s+(+j.equiposAtendidos||0),0);
  const tecMap={}; for(const j of jornadas){const o=tecMap[j.tecnico||"—"]||(tecMap[j.tecnico||"—"]={j:0,e:0}); o.j++; o.e+=+j.equiposAtendidos||0;}
  const tecRank = Object.entries(tecMap).map(([t,v])=>({t,j:v.j,e:v.e})).sort((a,b)=>b.e-a.e);

  // AMEF
  const SEVd={"Fuga de refrigerante":5,"Falla de compresor":9,"Falla electrica":7};
  let amef;
  if(amefRows && amefRows.length){
    amef = amefRows.map(r=>({modo:r.modo,efecto:r.efecto||"Parada del equipo",S:+r.S||5,O:+r.O||5,D:+r.D||5,npr:(+r.S||5)*(+r.O||5)*(+r.D||5)}));
  } else {
    amef = pareto.map(p=>{const S=SEVd[p.causa]||6; const O=Math.min(10,Math.max(1,Math.round(p.n/Math.max(1,n_fallas)*40)+2)); const D=5; return {modo:p.causa,efecto:"Parada / baja capacidad",S,O,D,npr:S*O*D};});
  }
  amef.sort((a,b)=>b.npr-a.npr);

  // Costos (solo llegan si quien genera el reporte es admin o jefe y el area los usa)
  let costos=null;
  { const tc=(a)=>(+a.costo.repuestos||0)+(+a.costo.servicio||0)+(+a.costo.manoObra||0);
    const conC=atenciones.filter(a=>a.costo&&tc(a)>0);
    if(conC.length){
      const r2=(x)=>Math.round(x*100)/100; const sum=(xs,f)=>xs.reduce((s,a)=>s+f(a),0);
      const cp=conC.filter(a=>a.tipo==="preventiva"), cc=conC.filter(a=>a.tipo==="correctiva");
      const total=sum(conC,tc), tPrev=sum(cp,tc), tCorr=sum(cc,tc);
      const mm={}; conC.forEach(a=>{const m=String(a.fecha).slice(0,7); const o=mm[m]||(mm[m]={p:0,c:0,o:0}); const t=tc(a); if(a.tipo==="preventiva")o.p+=t; else if(a.tipo==="correctiva")o.c+=t; else o.o+=t;});
      const meses=Object.keys(mm).sort().slice(-12).map(m=>({lab:MES[+m.slice(5,7)-1]+" "+m.slice(2,4),p:r2(mm[m].p),c:r2(mm[m].c),o:r2(mm[m].o)}));
      const agr=(key,xs,extra)=>{const o={}; xs.forEach(a=>{const k=key(a); const r=o[k]||(o[k]={k,t:0,n:0,f:0,...(extra?extra(a):{})}); r.t+=tc(a); r.n++; if(a.tipo==="correctiva")r.f++;}); return Object.values(o).map(r=>({...r,t:r2(r.t)})).sort((a,b)=>b.t-a.t);};
      costos={ n:conC.length, nTot:atenciones.length, total:r2(total), tPrev:r2(tPrev), tCorr:r2(tCorr), tOtro:r2(total-tPrev-tCorr),
        promFalla:cc.length?r2(tCorr/cc.length):null, promPrev:cp.length?r2(tPrev/cp.length):null,
        rep:r2(sum(conC,a=>+a.costo.repuestos||0)), mo:r2(sum(conC,a=>+a.costo.manoObra||0)), serv:r2(sum(conC,a=>+a.costo.servicio||0)), hh:r2(sum(conC,a=>+a.costo.horasHombre||0)),
        meses, porEq:agr(a=>a.equipoId,conC,a=>({nombre:a._nombre,ubic:a._gerencia})).slice(0,10), porGer:agr(a=>a._gerencia||"(sin ubicacion)",conC), porCausa:agr(a=>a.causa||"(sin causa)",cc).slice(0,8) };
    } }

  return { area,consNom,consUni,usaRef,termino, corte, dias, total,venc,aldia,cumpl, critC, ubicRank, tipoRank, consTipoRank,
    n_fallas,horas_tot,mttr,mtbf_d,disp,lambda,R30, pareto,corte80, mesData, ubicFail, topEq, reinc,
    consumo,cons_tot,susp,kg_susp,n_recarga:consumo.length, repRank, jorn,equipos_atend,n_jorn:jornadas.length,tecRank,
    prev_reg:prevs.length, amef, prio, maxIdx, matriz, confByCrit, costos };
}

/* ================= SVG CHARTS ================= */
const T = (x,y,s,{size=11,anchor="start",color=C.ink,bold=false})=>`<text x="${x}" y="${y}" font-family="Arial" font-size="${size}" fill="${color}" text-anchor="${anchor}"${bold?' font-weight="700"':''}>${esc(s)}</text>`;
function svgWrap(w,h,inner,title){
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial">`+
    `<rect width="${w}" height="${h}" fill="white"/>`+
    (title?T(w/2,22,title,{size:14,anchor:"middle",bold:true,color:C.carbon}):"")+inner+`</svg>`;
}
function svgDoughnut(segs,{w=300,h=210,title=""}={}){
  const cx=w/2, cy=h/2+10, r=Math.min(w,h)/2-30, ri=r*0.58;
  const tot=segs.reduce((s,x)=>s+x.value,0)||1; let a=-Math.PI/2; let paths="";
  for(const s of segs){const a2=a+2*Math.PI*(s.value/tot); const x1=cx+r*Math.cos(a),y1=cy+r*Math.sin(a),x2=cx+r*Math.cos(a2),y2=cy+r*Math.sin(a2);
    const xi1=cx+ri*Math.cos(a2),yi1=cy+ri*Math.sin(a2),xi2=cx+ri*Math.cos(a),yi2=cy+ri*Math.sin(a); const large=(a2-a)>Math.PI?1:0;
    paths+=`<path d="M${x1} ${y1} A${r} ${r} 0 ${large} 1 ${x2} ${y2} L${xi1} ${yi1} A${ri} ${ri} 0 ${large} 0 ${xi2} ${yi2} Z" fill="${s.color}"/>`; a=a2;}
  let leg=""; segs.forEach((s,i)=>{const ly=cy-10+i*20; leg+=`<rect x="${w-96}" y="${ly-9}" width="11" height="11" fill="${s.color}"/>`+T(w-80,ly,`${s.label} (${s.value})`,{size:10});});
  return svgWrap(w,h,paths+leg,title);
}
function svgHBar(items,{w=330,h=240,title="",color=C.amber,maxItems=12}={}){
  items=items.slice(0,maxItems); const n=items.length||1; const padL=Math.min(140,Math.max(70,...items.map(it=>it.label.length*5.4)));
  const x0=padL+6, x1=w-28, top=34, bot=h-18, bh=(bot-top)/n*0.64, gap=(bot-top)/n;
  const max=Math.max(1,...items.map(it=>it.value)); let bars="";
  bars+=`<line x1="${x0}" y1="${top}" x2="${x0}" y2="${bot}" stroke="${C.line}"/>`;
  items.forEach((it,i)=>{const y=top+gap*i+(gap-bh)/2; const bw=(x1-x0)*(it.value/max);
    bars+=`<rect x="${x0}" y="${y}" width="${Math.max(1,bw)}" height="${bh}" fill="${it.color||color}" rx="2"/>`+
      T(x0-5,y+bh/2+3.5,it.label,{size:9,anchor:"end"})+T(x0+bw+4,y+bh/2+3.5,fmt(it.value, it.value%1?1:0),{size:9,color:C.gray});});
  return svgWrap(w,h,bars,title);
}
function svgVStacked(groups,series,{w=330,h=240,title="",legend=true,stacked=true}={}){
  const n=groups.length||1; const top=52,bot=h-26,x0=40,x1=w-16; const gw=(x1-x0)/n;
  const totals=groups.map(g=>stacked? g.values.reduce((s,v)=>s+v,0): Math.max(...g.values));
  const max=Math.max(1,...totals); let out="";
  out+=`<line x1="${x0}" y1="${bot}" x2="${x1}" y2="${bot}" stroke="${C.line}"/>`;
  groups.forEach((g,i)=>{const cx=x0+gw*i;
    if(stacked){let yy=bot; g.values.forEach((v,si)=>{const bh=(bot-top)*(v/max); yy-=bh; out+=`<rect x="${cx+gw*0.22}" y="${yy}" width="${gw*0.56}" height="${Math.max(0,bh)}" fill="${series[si].color}"/>`;});}
    else{const bw=gw*0.56/g.values.length; g.values.forEach((v,si)=>{const bh=(bot-top)*(v/max); out+=`<rect x="${cx+gw*0.22+bw*si}" y="${bot-bh}" width="${bw*0.9}" height="${Math.max(0,bh)}" fill="${series[si].color}"/>`;});}
    out+=T(cx+gw/2,bot+13,g.label,{size:9,anchor:"middle"});});
  if(legend) series.forEach((s,i)=>{out+=`<rect x="${x0+i*90}" y="34" width="10" height="10" fill="${s.color}"/>`+T(x0+i*90+14,43,s.name,{size:9});});
  return svgWrap(w,h,out,title);
}
function svgPareto(items,{w=360,h=250,title="",color=C.amber,maxItems=10}={}){
  items=items.slice(0,maxItems); const n=items.length||1; const top=40,bot=h-52,x0=38,x1=w-34; const gw=(x1-x0)/n;
  const max=Math.max(1,...items.map(it=>it.value)); let out="";
  out+=`<line x1="${x0}" y1="${bot}" x2="${x1}" y2="${bot}" stroke="${C.line}"/>`;
  items.forEach((it,i)=>{const bh=(bot-top)*(it.value/max); const cx=x0+gw*i;
    out+=`<rect x="${cx+gw*0.18}" y="${bot-bh}" width="${gw*0.64}" height="${Math.max(0,bh)}" fill="${color}"/>`;
    out+=`<g transform="translate(${cx+gw/2},${bot+6}) rotate(35)">`+T(0,0,it.label.slice(0,14),{size:8,anchor:"start",color:C.gray})+`</g>`;});
  // linea acumulada
  let pts=items.map((it,i)=>{const cx=x0+gw*i+gw/2; const y=bot-(bot-top)*(it.cum); return `${cx},${y}`;}).join(" ");
  out+=`<polyline points="${pts}" fill="none" stroke="${C.carbon}" stroke-width="2"/>`;
  items.forEach((it,i)=>{const cx=x0+gw*i+gw/2; const y=bot-(bot-top)*(it.cum); out+=`<circle cx="${cx}" cy="${y}" r="2.4" fill="${C.carbon}"/>`;});
  return svgWrap(w,h,out,title);
}

/* ================= HTML (para PDF) ================= */
function buildHTML(R){
  const pct=(x,d=1)=>fmt(x*100,d)+" %";
  const sem = R.cumpl>=0.9?C.ok:(R.cumpl>=0.7?C.warn:C.danger);
  const semTxt = R.cumpl>=0.9?"Al dia":(R.cumpl>=0.7?"Atencion":"Critico");
  const kpi=(l,v,f,col=C.ink)=>`<div class="kpi"><div class="kl">${esc(l)}</div><div class="kv" style="color:${col}">${esc(v)}</div><div class="kf">${esc(f)}</div></div>`;
  const tbl=(head,rows)=>`<table><thead><tr>${head.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>typeof c==="object"?`<td style="background:${c.bg||'#fff'};color:${c.color||C.ink}">${esc(c.v)}</td>`:`<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const sheet=(t,sub,body)=>`<section class="pg"><div class="bar"><span>${esc(t)}</span><b>MANTTA</b></div><div class="sub">${esc(sub)}</div>${body}</section>`;
  const hasFallas=R.n_fallas>0, hasCons=R.consumo.length>0, hasReps=R.repRank.length>0;
  const hasConsSheet=hasCons||hasReps, hasJorn=R.n_jorn>0, hasAmef=hasFallas&&R.amef.length>0;

  const doh=svgDoughnut([{label:"Al dia",value:R.aldia,color:C.ok},{label:"Vencido",value:R.venc,color:C.danger}],{title:"Equipos al dia vs. vencidos"});
  const ubar=svgHBar(R.ubicRank.map(u=>({label:u.u,value:u.v})),{title:"Top ubicaciones con mas vencidos"});
  const par=svgPareto(R.pareto.map(p=>({label:p.causa,value:p.h,cum:p.acum})),{title:"Pareto: causas que mas horas pierden"});
  const mes=svgVStacked(R.mesData.map(m=>({label:m.lab,values:[m.n,m.p]})),[{name:"Fallas",color:C.danger},{name:"Preventivos",color:C.ok}],{title:"Fallas vs. preventivos por mes",stacked:false});
  const crit=svgVStacked(["A","B","C"].map(c=>({label:c,values:[R.critC[c].n-R.critC[c].v,R.critC[c].v]})),[{name:"Al dia",color:C.ok},{name:"Vencido",color:C.danger}],{title:"Por criticidad: al dia vs. vencido"});
  const topf=svgHBar(R.topEq.map(e=>({label:e.nombre,value:e.n})),{title:"Equipos con mas fallas"});

  const resumen=[
   `Plan preventivo: ${pct(R.cumpl)} de los equipos esta al dia. ${R.venc} de ${R.total} ya pasaron su fecha de mantenimiento.`,
   R.ubicRank.length?`Donde esta el atraso: ${R.ubicRank.slice(0,3).map(u=>`${u.u} (${u.v})`).join(", ")}.`:"",
   `Equipos importantes: ${R.critC.A.v} de ${R.critC.A.n} de criticidad A tienen el preventivo vencido.`,
   hasFallas?`Fallas: ${R.n_fallas} fallas dejaron equipos parados ${fmt(R.horas_tot)} horas en total (${fmt(R.mttr,1)} h por falla).`:"",
   hasFallas&&R.pareto.length?`Causas: ${R.pareto.slice(0,3).map(p=>p.causa).join(", ")} concentran el ${pct(R.pareto[Math.min(2,R.pareto.length-1)].acum,0)} de las horas perdidas.`:"",
   hasCons?`${R.consNom}: se consumieron ${fmt(R.cons_tot,1)} ${R.consUni}; ${R.susp.length} equipos con consumo repetido a revisar.`:"",
   hasAmef?`AMEF: el modo de mayor NPR es ${R.amef[0].modo} (NPR ${R.amef[0].npr}).`:"",
   R.prio.length?`Prioridad: el equipo a atender primero es ${R.prio[0].nombre} (indice ${R.prio[0].idx}, criticidad ${R.prio[0].crit}).`:"",
  ].filter(Boolean);

  const panel = `<section class="pg"><div class="bar"><span>TABLERO DE MANTENIMIENTO · ${esc(R.area.nombre||"Area")}</span><b>MANTTA</b></div>
   <div class="sub">Periodo cubierto: ${R.dias} dias · Generado: ${R.corte.toLocaleDateString("es-VE")} · Terminos tecnicos en la seccion Guia.</div>
   <h3>Lo mas importante en palabras simples</h3>
   <ul class="simple">${resumen.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>
   <div class="kpis">${kpi("Equipos totales",R.total,`Criticidad A/B/C: ${R.critC.A.n} / ${R.critC.B.n} / ${R.critC.C.n}`)}${kpi("Al dia",R.aldia,`de ${R.total} equipos`,C.ok)}${kpi("Preventivo vencido",R.venc,"ya debian revisarse",C.danger)}${kpi("Cumplimiento",pct(R.cumpl),`${semTxt} · meta 90 %`,sem)}</div>
   <div class="kpis">${kpi("Fallas registradas",R.n_fallas,`en ${R.dias} dias`)}${kpi("Horas fuera de servicio",fmt(R.horas_tot),"tiempo total parado",C.danger)}${kpi("MTTR · reparacion",fmt(R.mttr,1),"horas por falla")}${hasCons?kpi(R.consNom+" consumido",fmt(R.cons_tot,1),`${R.consUni} · ${R.susp.length} sospechosos`,C.amber2):kpi("Reincidentes",R.reinc.length,"equipos con 2+ fallas",C.amber2)}</div>
   <div class="kpis">${kpi("MTBF · entre fallas",fmt(R.mtbf_d),"dias promedio")}${kpi("Confiabilidad 30 dias",pct(R.R30),"prob. de no fallar",C.ok)}${kpi("Disponibilidad",pct(R.disp),"tiempo en operacion")}${kpi("Preventivos registrados",R.prev_reg,`en ${R.n_jorn} jornadas`)}</div>
   <div class="charts c3">${[doh,ubar,crit,hasFallas?par:"",hasFallas?mes:"",hasFallas?topf:""].filter(Boolean).join("")}</div></section>`;

  // Plan preventivo
  const planRows=R.ubicRank.map(u=>{const p=u.inv?u.v/u.inv:0; const lv=p>=0.3?"Critico":(p>0?"Atencion":"Al dia"); const col=lv==="Critico"?C.danger:(lv==="Atencion"?C.warn:C.ok);
    return [u.u,u.inv,u.v,fmt(p*100,0)+" %",{v:lv,bg:col,color:"#fff"}];});
  const plan = sheet("PLAN DE MANTENIMIENTO PREVENTIVO","Cuantos equipos pasaron su fecha de revision, en que ubicaciones y que tan importantes son.",
    `<div class="two"><div>${tbl(["Ubicacion","Inventario","Vencidos","% vencido","Alerta"],planRows)}</div>
     <div>${tbl(["Criticidad","Equipos","Vencidos","% venc"],["A","B","C"].map(c=>[c,R.critC[c].n,R.critC[c].v,fmt(R.critC[c].n?R.critC[c].v/R.critC[c].n*100:0,0)+" %"]))}
     <h4>Equipos por tipo</h4>${tbl(["Tipo","Equipos","% total"],R.tipoRank.map(t=>[t.t,t.n,fmt(t.n/R.total*100,0)+" %"]))}</div></div>
     <div class="charts">${svgHBar(R.ubicRank.map(u=>({label:u.u,value:u.v})),{title:"Ubicaciones con equipos vencidos",w:360})}${crit}${svgHBar(R.tipoRank.map(t=>({label:t.t,value:t.n})),{title:"Equipos por tipo",color:C.amber2,w:360})}
       <div class="insight"><h4>Lectura del plan</h4><p>Cumplimiento del area: <b style="color:${R.cumpl>=0.9?C.ok:(R.cumpl>=0.7?C.warn:C.danger)}">${fmt(R.cumpl*100,1)} %</b> (${R.aldia} al dia de ${R.total}).</p><p>Los equipos de <b>criticidad A</b> vencidos (${R.critC.A.v} de ${R.critC.A.n}) son los primeros a programar.</p>${R.ubicRank.length?`<p>Empieza por <b>${R.ubicRank[0].u}</b> y <b>${R.ubicRank.length>1?R.ubicRank[1].u:""}</b>, que concentran el mayor atraso.</p>`:""}</div></div>`);

  // Priorizacion por criticidad
  const mcell=(crank,col,val)=>{const score=(3-crank)+col; const bg=score>=3?C.danger:(score>=2?C.warn:(val>0?C.ok:"#fff")); const co=score>=1&&val>0?"#fff":C.ink; return `<td style="background:${bg};color:${co};text-align:center;font-weight:700">${val}</td>`;};
  const matrizTbl=`<table><thead><tr><th>Criticidad vs Fallas</th><th>0 fallas</th><th>1 falla</th><th>2+ fallas</th></tr></thead><tbody>`+
    ["A","B","C"].map((c,ci)=>`<tr><td style="font-weight:700;text-align:center">${c}</td>${[0,1,2].map(col=>mcell(ci,col,R.matriz[c][col])).join("")}</tr>`).join("")+`</tbody></table>`;
  const bandaColor=(b)=> b==="Alta"?C.danger:(b==="Media"?C.warn:C.ok);
  const prioRows=R.prio.slice(0,15).map(p=>[`${p.nombre} · ${p.ubic}`,p.crit,p.fallas,p.horas,p.vencido?"Sí":"No",p.idx,{v:p.banda,bg:bandaColor(p.banda),color:"#fff"}]);
  const confTbl = R.n_fallas? `<h4>Confiabilidad por criticidad</h4>${tbl(["Criticidad","Equipos","Fallas","MTBF(d)","MTTR(h)","Disp."],R.confByCrit.map(x=>[x.c,x.nEq,x.fallas,x.mtbf,x.mttr,fmt(x.disp*100,1)+" %"]))}` : "";
  const priSh = sheet("PRIORIZACION POR CRITICIDAD","Que equipos atender primero. Combina la criticidad del equipo con cuanto falla, cuanto tiempo para y si tiene el preventivo vencido (base para el plan DMAIC).",
    `<div class="two"><div><h4>Matriz de criticidad (equipos)</h4>${matrizTbl}<p class="note">Rojo = critico y repite fallas (atender primero). Verde = bajo riesgo.</p>${confTbl}</div>
     <div><h4>Equipos a priorizar (Top 15 por indice)</h4>${tbl(["Equipo · Ubicacion","Crit.","Fallas","Horas","Vencido","Indice","Prioridad"],prioRows)}</div></div>
     <p class="note">Indice de prioridad = peso de criticidad (A=5, B=3, C=1) x (fallas + 1) x (1 + horas/24) x (1,3 si esta vencido). Mayor indice = atender primero.</p>
     <div class="charts">${svgHBar(R.prio.slice(0,12).map(p=>({label:p.nombre,value:p.idx})),{title:"Equipos por indice de prioridad (Top 12)",w:420})}
       <div class="insight"><h4>Como usar esta priorizacion</h4>${(()=>{const a=R.prio.filter(p=>p.banda==="Alta").length,m=R.prio.filter(p=>p.banda==="Media").length,b=R.prio.filter(p=>p.banda==="Baja").length;return `<p>De ${R.total} equipos: <b style="color:${C.danger}">${a} en prioridad Alta</b>, ${m} Media y ${b} Baja.</p><p>Arranca el plan por los de prioridad Alta (criticos que repiten fallas o estan vencidos), luego Media. Los de prioridad Baja pueden ir a frecuencia normal.</p><p>Cruza esta lista con el AMEF: un equipo de prioridad Alta cuya falla principal tenga NPR alto es el caso mas urgente.</p>`;})()}</div></div>`);

  // Fallas
  const parRows=R.pareto.map((p,i)=>[{v:p.causa,bg:i<R.corte80?C.yellowbg:""},p.n,p.h,fmt(p.pct*100,1)+" %",fmt(p.acum*100,1)+" %"]);
  const fallasSh = sheet("FALLAS Y TIEMPO FUERA DE SERVICIO","Que causa las fallas, cuanto tiempo dejan parados los equipos y que ubicaciones y equipos fallan mas.",
    `<div class="two"><div>${tbl(["Causa","N° fallas","Horas","% horas","% acum"],parRows)}
       <p class="note">Filas en amarillo = causas que juntan el 80 % de las horas perdidas.</p></div>
     <div>${tbl(["Mes","Fallas","Horas","Prev."],R.mesData.map(m=>[m.lab,m.n,m.h,m.p]))}
       <h4>Fallas por ubicacion</h4>${tbl(["Ubicacion","Fallas","Horas","H/falla"],R.ubicFail.map(u=>[u.u,u.n,u.h,fmt(u.h/u.n,1)]))}</div></div>
     <h4>Equipos que mas fallaron (Top 10)</h4>${tbl(["Equipo · Ubicacion","Fallas","Horas","MTBF(d)","MTTR(h)","Disp."],R.topEq.slice(0,10).map(e=>[`${e.nombre} · ${e.ubic}`,e.n,e.h,e.mtbf,e.mttr,fmt(e.disp*100,1)+" %"]))}
     <div class="charts">${par}${mes}${svgHBar(R.ubicFail.map(u=>({label:u.u,value:u.h})),{title:"Horas fuera por ubicacion",color:C.danger,w:360})}
       <div class="insight"><h4>Donde atacar las fallas</h4>${R.pareto.length?`<p>Las causas <b>${R.pareto.slice(0,R.corte80).map(p=>p.causa).join(", ")}</b> explican el 80 % de las horas perdidas. Atacar esas primero da el mayor retorno.</p>`:""}${R.ubicFail.length?`<p>La ubicacion con mas horas fuera de servicio es <b>${R.ubicFail[0].u}</b> (${R.ubicFail[0].h} h).</p>`:""}${R.reinc.length?`<p><b>${R.reinc.length} equipos</b> fallaron 2 o mas veces: son candidatos a revision a fondo (ver AMEF y priorizacion).</p>`:""}</div></div>`);

  // Consumible y repuestos
  const consRows=R.consumo.slice(0,16).map(c=>[c.nombre,c.ubic,c.kg,c.recargas,{v:c.susp?"Si":"No",bg:c.susp?C.danger:C.ok,color:"#fff"}]);
  const consKpis=[hasCons?kpi(R.consNom+" consumido",fmt(R.cons_tot,1),R.consUni+" total",C.amber2):"",hasCons?kpi("Equipos con recarga",R.n_recarga,"al menos una vez"):"",hasCons?kpi("Sospechosos",R.susp.length,`consumo repetido · ${fmt(R.kg_susp,1)} ${R.consUni}`,C.danger):"",hasReps?kpi("Tipos de repuesto",R.repRank.length,"distintos usados"):""].filter(Boolean).join("");
  const consLeft=hasCons?`<div>${tbl(["Equipo","Ubicacion",R.consUni,"Recargas","¿Sosp.?"],consRows)}</div>`:"";
  const consRight=hasReps?`<div>${tbl(["Repuesto","Veces","Equipos","Ultimo uso"],R.repRank.slice(0,10).map(r=>[r.r,r.n,r.eq,r.ult]))}</div>`:"";
  const consItems=[hasCons?svgHBar(R.consumo.slice(0,12).map(c=>({label:c.nombre,value:c.kg})),{title:R.consNom+" por equipo (Top 12)",w:360}):"",hasReps?svgHBar(R.repRank.map(r=>({label:r.r,value:r.n})),{title:"Repuestos mas usados",color:C.amber2,w:360}):""].filter(Boolean);
  if(consItems.length===1){ consItems.push(`<div class="insight"><h4>Que mirar aqui</h4>${hasCons?`<p>Se consumieron <b>${fmt(R.cons_tot,1)} ${R.consUni}</b> de ${R.consNom.toLowerCase()}. <b style="color:${C.danger}">${R.susp.length} equipos</b> recibieron 2 o mas recargas: son los sospechosos de fuga o desgaste, hay que revisarlos antes de volver a cargar.</p>`:`<p>Se registraron <b>${R.repRank.length} tipos de repuesto</b>. Los que mas se repiten suelen apuntar a una falla de fondo que conviene atacar con el AMEF.</p>`}</div>`); }
  const consCharts=consItems.join("");
  const consSh = sheet(`${R.consNom.toUpperCase()} Y REPUESTOS`,`Consumo del area, equipos con consumo repetido (posible fuga o desgaste) y repuestos mas usados.`,
    `<div class="kpis">${consKpis}</div><div class="two">${consLeft}${consRight}</div><div class="charts">${consCharts}</div>`);

  // Costos
  let coSh="";
  if(R.costos){ const K=R.costos; const usd=(n)=>"$ "+fmt(n,n%1?2:0); const pc=(x)=>K.total?Math.round(x/K.total*100):0;
    const coChart=svgVStacked(K.meses.map(m=>({label:m.lab,values:[m.p,m.c,m.o]})),[{name:"Preventivo",color:C.ok},{name:"Correctivo",color:C.danger},{name:"Revision",color:C.gray}],{title:"Costo por mes (USD)",w:360,h:250});
    const coEq=svgHBar(K.porEq.map(e=>({label:e.nombre,value:e.t})),{title:"Equipos mas costosos (USD)",color:C.amber2,w:360,h:250});
    const top=K.porEq[0];
    const coIns=`<div class="insight"><h4>Lectura de los costos</h4><p>${K.tCorr>K.tPrev?`Se gasta mas en <b style="color:${C.danger}">correctivos (${usd(K.tCorr)})</b> que en preventivos (${usd(K.tPrev)}). Reforzar el preventivo en los equipos que mas fallan suele bajar el costo total.`:`El gasto <b style="color:${C.ok}">preventivo (${usd(K.tPrev)})</b> supera al correctivo (${usd(K.tCorr)}): el mantenimiento esta mayormente planificado.`}</p>${top&&pc(top.t)>=20?`<p><b>${esc(top.nombre)}</b> concentra el ${pc(top.t)} % del gasto: conviene evaluar su condicion.</p>`:""}<p class="note">${K.n} de ${K.nTot} registros del periodo tienen costo cargado. Los registros sin costo no entran en los promedios.</p></div>`;
    coSh = sheet("COSTOS DE MANTENIMIENTO","Costos en dolares (USD) cargados en cada mantenimiento: repuestos y materiales, servicio externo y mano de obra.",
      `<div class="kpis">${kpi("Total del periodo",usd(K.total),`${K.n} registros con costo`)}${kpi("Preventivo / correctivo",`${pc(K.tPrev)} / ${pc(K.tCorr)} %`,"del gasto total")}${kpi("Costo prom. por falla",K.promFalla==null?"—":usd(K.promFalla),"correctivos",C.danger)}${kpi("Costo prom. preventivo",K.promPrev==null?"—":usd(K.promPrev),"por preventivo",C.ok)}</div>
       <div class="two"><div>${tbl(["Concepto","USD","%"],[["Repuestos y materiales",usd(K.rep),pc(K.rep)+" %"],["Mano de obra",usd(K.mo),pc(K.mo)+" %"],["Servicio externo",usd(K.serv),pc(K.serv)+" %"],[{v:"Total",bg:C.light},{v:usd(K.total),bg:C.light},{v:"100 %",bg:C.light}]])}${K.hh?`<p class="note">${fmt(K.hh,1)} horas-hombre en total.</p>`:""}
         <h4>Por ubicacion</h4>${tbl(["Ubicacion","USD","%"],K.porGer.slice(0,10).map(g=>[g.k,usd(g.t),pc(g.t)+" %"]))}</div>
         <div><h4>Equipos mas costosos (Top 10)</h4>${tbl(["Equipo · Ubicacion","Fallas","Reg.","USD"],K.porEq.map(e=>[`${e.nombre} · ${e.ubic||""}`,e.f,e.n,usd(e.t)]))}
         ${K.porCausa.length?`<h4>Costo de fallas por causa</h4>${tbl(["Causa","Fallas","USD"],K.porCausa.map(c=>[c.k,c.n,usd(c.t)]))}`:""}</div></div>
       <div class="charts c3">${coChart}${coEq}${coIns}</div>`);
  }

  // Jornadas
  const jSh = sheet("JORNADAS DE MANTENIMIENTO","Una jornada es una visita programada de la cuadrilla a una ubicacion para hacer el preventivo de varios equipos seguidos.",
    `<div class="kpis">${kpi("Jornadas",R.n_jorn,"visitas")}${kpi("Equipos atendidos",R.equipos_atend,"en total")}${kpi("Promedio",R.n_jorn?fmt(R.equipos_atend/R.n_jorn,1):"—","equipos por visita")}</div>
     ${tbl(["Jornada","Inicio","Fin","Equipos","Cuadrilla","Tipos atendidos"],R.jorn.map(j=>[j.nombre,j.ini,j.fin,j.equipos,j.tec,j.comp]))}
     <h4>Equipos atendidos por cuadrilla</h4>${tbl(["Cuadrilla","Jornadas","Equipos"],R.tecRank.map(t=>[t.t,t.j,t.e]))}
     <div class="charts">${svgHBar(R.jorn.map(j=>({label:j.nombre,value:j.equipos})),{title:"Equipos atendidos por jornada",w:360})}
       <div class="insight"><h4>Lectura de las jornadas</h4><p>Se realizaron <b>${R.n_jorn} jornadas</b> que atendieron <b>${R.equipos_atend} equipos</b> en total (promedio ${R.n_jorn?fmt(R.equipos_atend/R.n_jorn,1):"—"} por jornada).</p>${R.ubicRank.length?`<p>Donde mas conviene programar la proxima jornada: <b>${R.ubicRank[0].u}</b> (${R.ubicRank[0].v} equipos con preventivo vencido).</p>`:""}<p>Mas jornadas enfocadas en las ubicaciones con mas vencidos es lo que sube el cumplimiento del plan.</p></div></div>`);

  // AMEF
  const amRows=R.amef.map(a=>{const pr=a.npr>=200?"Alta":(a.npr>=100?"Media":"Baja"); const col=pr==="Alta"?C.danger:(pr==="Media"?C.warn:C.ok);
    return [{v:a.modo,bg:a.npr>=200?C.yellowbg:""},a.efecto,a.S,a.O,a.D,{v:a.npr,bg:a.npr>=200?C.yellowbg:""},{v:pr,bg:col,color:"#fff"}];});
  let acn=0; const tnpr=R.amef.reduce((s,a)=>s+a.npr,0)||1;
  const amChart=svgPareto(R.amef.map(a=>{acn+=a.npr; return {label:a.modo,value:a.npr,cum:acn/tnpr};}),{title:"Pareto de NPR por modo de falla",w:440,h:260,maxItems:12});
  const amAlta=R.amef.filter(a=>a.npr>=200).length, amMedia=R.amef.filter(a=>a.npr>=100&&a.npr<200).length;
  const amInsight=`<div class="insight"><h4>Como usar el AMEF</h4><p>Hay <b style="color:${C.danger}">${amAlta} modos de prioridad Alta</b> y ${amMedia} Media. El de mayor NPR es <b>${R.amef[0].modo}</b> (NPR ${R.amef[0].npr}).</p><p>Para bajar el NPR tienes tres palancas: reducir la <b>ocurrencia</b> (mas preventivo en la causa), la <b>gravedad</b> (redundancia o proteccion) o mejorar la <b>deteccion</b> (inspeccion o sensores).</p><p>Cruza este orden con la priorizacion por equipo: un equipo de prioridad Alta cuya causa principal este arriba en este Pareto es el caso mas urgente del plan.</p></div>`;
  const amSh = sheet("AMEF · PRIORIZACION POR NPR","NPR = Severidad x Ocurrencia x Deteccion. Los modos con mayor NPR son los que conviene atacar primero (base para el plan con DMAIC).",
    `${tbl(["Modo de falla","Efecto","Sev.","Ocu.","Det.","NPR","Prioridad"],amRows)}
     <p class="note">Gravedad (S), Ocurrencia (O) y Deteccion (D) de 1 a 10. NPR de 200 o mas: prioridad alta (amarillo); de 100 a 199: media; menos de 100: baja. Mismo criterio que la pantalla de Analisis.</p>
     <div class="charts">${amChart}${amInsight}</div>`);

  // Guia
  const glos=[["Cumplimiento del plan","% de equipos al dia con su preventivo.","Mas alto es mejor."],
    ["MTTR","Horas promedio para reparar una falla.","Mas bajo = mas rapido."],
    ["MTBF","Dias promedio entre una falla y la siguiente.","Mas alto = mas confiable."],
    ["Confiabilidad 30 dias","Probabilidad de no fallar en 30 dias.","Mas alto es mejor."],
    ["Indice de prioridad","Combina criticidad, fallas, horas paradas y vencido en un solo numero.","Mayor = atender primero."],
    ["Matriz de criticidad","Cruza la criticidad del equipo con cuanto falla.","Rojo = critico y repite."],
    hasFallas?["Pareto","80/20: pocas causas explican la mayoria de las horas.","Ataca las barras altas."]:null,
    hasAmef?["AMEF / NPR","Severidad x Ocurrencia x Deteccion por modo de falla.","NPR alto = atender primero."]:null,
    hasCons?[`Consumo sospechoso`,`Equipo que recibe ${R.consNom.toLowerCase()} 2+ veces.`,"Posible fuga o desgaste."]:null].filter(Boolean);
  const guia = sheet("GUIA: COMO LEER ESTE REPORTE","Significado de cada termino tecnico, en palabras simples.",
    tbl(["Termino","En palabras simples","Como leerlo"],glos));

  const css=`*{box-sizing:border-box}body{margin:0;font-family:Arial,Helvetica,sans-serif;color:${C.ink};font-size:12px}
   .pg{padding:14px 22px 6px}
   .bar{background:${C.carbon};color:#fff;font-size:16px;font-weight:700;padding:9px 14px;display:flex;justify-content:space-between;align-items:center;page-break-after:avoid;margin-top:6px}
   .bar b{color:${C.amber};font-size:13px}
   .sub{color:${C.gray};font-size:10px;margin:5px 0 10px;page-break-after:avoid}
   h3{color:${C.carbon};font-size:13px;margin:12px 0 6px;text-transform:uppercase;page-break-after:avoid}
   h4{color:${C.carbon};font-size:12px;margin:12px 0 5px;page-break-after:avoid}
   ul.simple{margin:0;padding-left:16px} ul.simple li{margin:3px 0}
   .kpis{display:flex;gap:10px;margin:10px 0;page-break-inside:avoid}
   .kpi{flex:1;background:${C.light};padding:9px 11px;border-radius:4px}
   .kl{font-size:9px;color:${C.gray};font-weight:700;text-transform:uppercase}
   .kv{font-size:24px;font-weight:700;line-height:1.1;margin:2px 0}
   .kf{font-size:8px;color:${C.gray}}
   table{border-collapse:collapse;width:100%;margin:4px 0 8px;font-size:10px;page-break-inside:avoid}
   th{background:${C.carbon};color:#fff;font-weight:700;padding:4px 6px;text-align:center;border:1px solid ${C.line}}
   td{padding:3px 6px;border:1px solid ${C.line}}
   .two{display:flex;gap:16px} .two>div{flex:1}
   .charts{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:8px;align-items:start}
   .charts.c3{grid-template-columns:repeat(3,1fr)}
   .charts.c1{grid-template-columns:1fr}
   .charts svg{width:100%;height:auto;border:1px solid ${C.line};border-radius:4px;background:#fff;page-break-inside:avoid}
   .insight{background:${C.light};border-radius:4px;padding:11px 13px;font-size:11px;line-height:1.5;color:${C.ink}}
   .insight h4{margin:0 0 5px}
   .note{font-size:9px;color:${C.gray};font-style:italic;margin:2px 0}
   section{page-break-inside:auto}
   @media print{.pg{padding:10px 16px}}`;
  const secciones=[panel,plan,priSh,hasFallas?fallasSh:"",hasConsSheet?consSh:"",coSh,hasJorn?jSh:"",hasAmef?amSh:"",guia].filter(Boolean).join("");
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Reporte Mantta</title><style>${css}</style></head><body>${secciones}</body></html>`;
}

/* ================= EXCEL (ExcelJS) ================= */
const ARGB = (hex)=> "FF"+hex.replace("#","");
async function buildWorkbook(R, ExcelJS, pngFor, raw={}){
  const wb = new ExcelJS.Workbook();
  const fill=(c)=>({type:"pattern",pattern:"solid",fgColor:{argb:ARGB(c)}});
  const F=(o={})=>({name:"Arial",size:o.size||11,bold:!!o.bold,italic:!!o.italic,color:{argb:ARGB(o.color||C.ink)}});
  const AL=(h="left",wrap=false)=>({horizontal:h,vertical:"middle",wrapText:wrap});
  const thin={style:"thin",color:{argb:ARGB(C.line)}};
  const BD={top:thin,left:thin,right:thin,bottom:thin};
  const img = async (ws,svg,col,row,w,h)=>{ if(!pngFor) return; try{const buf=await pngFor(svg,w,h); if(!buf)return; const id=wb.addImage({buffer:buf,extension:"png"}); ws.addImage(id,{tl:{col,row},ext:{width:w,height:h}});}catch(e){} };
  const newSheet=(name)=>{const ws=wb.addWorksheet(name,{views:[{showGridLines:false}],pageSetup:{orientation:"landscape",fitToWidth:1,fitToHeight:0,margins:{left:0.3,right:0.3,top:0.4,bottom:0.4,header:0,footer:0}}}); return ws;};
  const bar=(ws,row,title)=>{ws.mergeCells(row,2,row,12); const c=ws.getCell(row,2); c.value=title; c.font=F({bold:true,size:16,color:C.white}); c.alignment=AL(); for(let i=2;i<=13;i++) ws.getCell(row,i).fill=fill(C.carbon); const m=ws.getCell(row,13); m.value="MANTTA"; m.font=F({bold:true,size:12,color:C.amber}); m.alignment=AL("right"); ws.getRow(row).height=24;};
  const sub=(ws,row,t)=>{ws.mergeCells(row,2,row,13); const c=ws.getCell(row,2); c.value=t; c.font=F({size:9,color:C.gray}); c.alignment=AL("left",true); ws.getRow(row).height=22;};
  const head=(ws,row,cols,start=2)=>{cols.forEach((h,i)=>{const c=ws.getCell(row,start+i); c.value=h; c.font=F({bold:true,size:9,color:C.white}); c.fill=fill(C.carbon); c.alignment=AL("center",true); c.border=BD;});};
  const td=(ws,row,col,val,o={})=>{const c=ws.getCell(row,col); c.value=val; c.font=F({size:o.size||9,bold:o.bold,color:o.color||C.ink}); c.alignment=AL(o.align||"left",o.wrap); if(o.bg)c.fill=fill(o.bg); c.border=BD; return c;};
  const kpi=(ws,col,row,label,value,foot,vcolor=C.ink)=>{
    for(const[r,txt,o] of [[row,label,{bold:true,size:9,color:C.gray}],[row+1,value,{bold:true,size:20,color:vcolor}],[row+2,foot,{size:8,color:C.gray,wrap:true}]]){
      ws.mergeCells(r,col,r,col+2); const c=ws.getCell(r,col); c.value=txt; c.font=F(o); c.alignment=AL("left",o.wrap); for(let i=col;i<=col+2;i++) ws.getCell(r,i).fill=fill(C.light);}
    ws.getRow(row).height=14; ws.getRow(row+1).height=28; ws.getRow(row+2).height=20;};
  const pct=(x,d=1)=> (x*100).toFixed(d)+" %";
  const hasFallas=R.n_fallas>0, hasCons=R.consumo.length>0, hasReps=R.repRank.length>0;
  const hasConsSheet=hasCons||hasReps, hasJorn=R.n_jorn>0, hasAmef=hasFallas&&R.amef.length>0;

  // ---------- PANEL ----------
  let P=newSheet("Panel");
  [22,12,12,22,12,12,22,12,12,22,12,12,12].forEach((w,i)=>P.getColumn(i+2).width=w);
  bar(P,2,`TABLERO DE MANTENIMIENTO  ·  ${R.area.nombre||"Area"}`);
  sub(P,3,`Periodo cubierto: ${R.dias} dias · Generado: ${R.corte.toLocaleDateString("es-VE")} · Terminos tecnicos en la hoja Guia.`);
  P.getCell("B5").value="LO MAS IMPORTANTE EN PALABRAS SIMPLES"; P.getCell("B5").font=F({bold:true,size:12,color:C.carbon});
  const simple=[`Plan preventivo: ${pct(R.cumpl)} al dia. ${R.venc} de ${R.total} ya pasaron su fecha.`,
    R.ubicRank.length?`Mas vencidos: ${R.ubicRank.slice(0,3).map(u=>`${u.u} (${u.v})`).join(", ")}.`:"",
    `Criticos A vencidos: ${R.critC.A.v} de ${R.critC.A.n}.`,
    hasFallas?`Fallas: ${R.n_fallas} · ${R.horas_tot} h paradas · ${R.mttr.toFixed(1)} h por falla.`:"",
    hasAmef?`Modo de mayor NPR (AMEF): ${R.amef[0].modo} (NPR ${R.amef[0].npr}).`:"",
    R.prio.length?`Prioridad: atender primero ${R.prio[0].nombre} (indice ${R.prio[0].idx}).`:""].filter(Boolean);
  let rr=6; for(const s of simple){P.mergeCells(rr,2,rr,13); const c=P.getCell(rr,2); c.value="•  "+s; c.font=F({size:10}); c.alignment=AL("left",true); P.getRow(rr).height=15; rr++;}
  P.getCell("B13").value="1 · PLAN DE MANTENIMIENTO PREVENTIVO"; P.getCell("B13").font=F({bold:true,size:11,color:C.carbon});
  const sem=R.cumpl>=0.9?C.ok:(R.cumpl>=0.7?C.warn:C.danger);
  kpi(P,2,14,"EQUIPOS TOTALES",R.total,`A/B/C: ${R.critC.A.n} / ${R.critC.B.n} / ${R.critC.C.n}`);
  kpi(P,5,14,"AL DIA",R.aldia,`de ${R.total}`,C.ok); kpi(P,8,14,"PREVENTIVO VENCIDO",R.venc,"ya debian revisarse",C.danger);
  kpi(P,11,14,"CUMPLIMIENTO",pct(R.cumpl),"meta 90 %",sem);
  P.getCell("B18").value="2 · FALLAS Y TIEMPO FUERA DE SERVICIO"; P.getCell("B18").font=F({bold:true,size:11,color:C.carbon});
  kpi(P,2,19,"FALLAS",R.n_fallas,`en ${R.dias} dias`); kpi(P,5,19,"HORAS FUERA",R.horas_tot,"total parado",C.danger);
  kpi(P,8,19,"MTTR",R.mttr.toFixed(1),"h por falla"); if(hasCons) kpi(P,11,19,R.consNom.toUpperCase(),R.cons_tot,`${R.consUni} · ${R.susp.length} sosp.`,C.amber2); else kpi(P,11,19,"REINCIDENTES",R.reinc.length,"equipos 2+ fallas",C.amber2);
  P.getCell("B23").value="3 · CONFIABILIDAD"; P.getCell("B23").font=F({bold:true,size:11,color:C.carbon});
  kpi(P,2,24,"MTBF",Math.round(R.mtbf_d),"dias"); kpi(P,5,24,"CONFIABILIDAD 30d",pct(R.R30),"no fallar en 30 dias",C.ok);
  kpi(P,8,24,"DISPONIBILIDAD",pct(R.disp),"en operacion"); kpi(P,11,24,"PREVENTIVOS",R.prev_reg,`en ${R.n_jorn} jornadas`);
  await img(P,svgDoughnut([{label:"Al dia",value:R.aldia,color:C.ok},{label:"Vencido",value:R.venc,color:C.danger}],{title:"Al dia vs. vencidos"}),1,28,300,210);
  await img(P,svgHBar(R.ubicRank.map(u=>({label:u.u,value:u.v})),{title:"Top ubicaciones vencidos"}),6,28,330,210);
  if(hasFallas){
    await img(P,svgPareto(R.pareto.map(p=>({label:p.causa,value:p.h,cum:p.acum})),{title:"Pareto de causas"}),1,40,360,220);
    await img(P,svgVStacked(R.mesData.map(m=>({label:m.lab,values:[m.n,m.p]})),[{name:"Fallas",color:C.danger},{name:"Prev",color:C.ok}],{title:"Fallas vs preventivos/mes",stacked:false}),6,40,330,220);
  }

  // ---------- PLAN PREVENTIVO ----------
  let PP=newSheet("Plan preventivo");
  [24,13,12,12,12,3,3,14,11,11,11].forEach((w,i)=>PP.getColumn(i+2).width=w);
  bar(PP,2,"PLAN DE MANTENIMIENTO PREVENTIVO"); sub(PP,3,"Equipos con preventivo vencido por ubicacion, criticidad y tipo.");
  PP.getCell("B5").value="Vencidos por ubicacion"; PP.getCell("B5").font=F({bold:true,color:C.carbon});
  head(PP,6,["Ubicacion","Inventario","Vencidos","% vencido","Alerta"]); rr=7;
  for(const u of R.ubicRank){const p=u.inv?u.v/u.inv:0; const lv=p>=0.3?"Critico":(p>0?"Atencion":"Al dia"); const col=lv==="Critico"?C.danger:(lv==="Atencion"?C.warn:C.ok);
    td(PP,rr,2,u.u); td(PP,rr,3,u.inv,{align:"center"}); td(PP,rr,4,u.v,{align:"center"}); td(PP,rr,5,(p*100).toFixed(0)+" %",{align:"center"}); td(PP,rr,6,lv,{align:"center",color:C.white,bg:col}); rr++;}
  PP.getCell("I5").value="Por criticidad"; PP.getCell("I5").font=F({bold:true,color:C.carbon});
  head(PP,6,["Criticidad","Equipos","Vencidos","% venc"],9); let r2=7;
  for(const c of "ABC"){const n=R.critC[c].n,v=R.critC[c].v; td(PP,r2,9,c,{align:"center"});td(PP,r2,10,n,{align:"center"});td(PP,r2,11,v,{align:"center"});td(PP,r2,12,(n?v/n*100:0).toFixed(0)+" %",{align:"center"}); r2++;}
  PP.getCell("I12").value="Equipos por tipo"; PP.getCell("I12").font=F({bold:true,color:C.carbon});
  head(PP,13,["Tipo","Equipos","% total"],9); r2=14;
  for(const t of R.tipoRank){td(PP,r2,9,t.t);td(PP,r2,10,t.n,{align:"center"});td(PP,r2,11,(t.n/R.total*100).toFixed(0)+" %",{align:"center"}); r2++;}
  await img(PP,svgHBar(R.ubicRank.map(u=>({label:u.u,value:u.v})),{title:"Ubicaciones con vencidos",w:360}),1,rr+1,360,230);
  await img(PP,svgVStacked(["A","B","C"].map(c=>({label:c,values:[R.critC[c].n-R.critC[c].v,R.critC[c].v]})),[{name:"Al dia",color:C.ok},{name:"Vencido",color:C.danger}],{title:"Criticidad"}),8,21,300,210);

  // ---------- PRIORIZACION POR CRITICIDAD ----------
  let PR=newSheet("Priorizacion");
  [28,8,9,9,10,9,3,26,8,9,9,12].forEach((w,i)=>PR.getColumn(i+2).width=w);
  bar(PR,2,"PRIORIZACION POR CRITICIDAD"); sub(PR,3,"Que equipos atender primero: combina criticidad, fallas, horas paradas y preventivo vencido (base para DMAIC).");
  PR.getCell("B5").value="Matriz de criticidad (N° de equipos)"; PR.getCell("B5").font=F({bold:true,color:C.carbon});
  head(PR,6,["Criticidad \\ Fallas","0 fallas","1 falla","2+ fallas"]); rr=7;
  ["A","B","C"].forEach((c,ci)=>{ td(PR,rr,2,c,{bold:true,align:"center"}); [0,1,2].forEach(col=>{const score=(3-ci)+col; const bg=score>=3?C.danger:(score>=2?C.warn:(R.matriz[c][col]>0?C.ok:C.white)); const co=score>=1&&R.matriz[c][col]>0?C.white:C.ink; td(PR,rr,3+col,R.matriz[c][col],{align:"center",bold:true,bg,color:co}); }); rr++; });
  if(R.n_fallas){ PR.getCell(`B${rr+1}`).value="Confiabilidad por criticidad"; PR.getCell(`B${rr+1}`).font=F({bold:true,color:C.carbon});
    head(PR,rr+2,["Criticidad","Equipos","Fallas","MTBF(d)","MTTR(h)","Disp."]); let r3=rr+3;
    for(const x of R.confByCrit){td(PR,r3,2,x.c,{align:"center"});td(PR,r3,3,x.nEq,{align:"center"});td(PR,r3,4,x.fallas,{align:"center"});td(PR,r3,5,x.mtbf,{align:"center"});td(PR,r3,6,x.mttr,{align:"center"});td(PR,r3,7,(x.disp*100).toFixed(1)+"%",{align:"center"}); r3++;} }
  PR.getCell("I5").value="Equipos a priorizar (Top 15 por indice)"; PR.getCell("I5").font=F({bold:true,color:C.carbon});
  head(PR,6,["Equipo · Ubicacion","Crit.","Fallas","Indice","Prioridad"],9); let rp2=7;
  for(const p of R.prio.slice(0,15)){const col=p.banda==="Alta"?C.danger:(p.banda==="Media"?C.warn:C.ok); const bg=p.banda==="Alta"?C.yellowbg:null;
    td(PR,rp2,9,`${p.nombre} · ${p.ubic}`,{bg});td(PR,rp2,10,p.crit,{align:"center",bg});td(PR,rp2,11,p.fallas,{align:"center",bg});td(PR,rp2,12,p.idx,{align:"center",bold:true,bg});td(PR,rp2,13,p.banda,{align:"center",color:C.white,bg:col}); rp2++; }
  PR.getCell(`B${rr+8}`).value="Indice = peso criticidad (A=5,B=3,C=1) x (fallas+1) x (1+horas/24) x (1.3 si vencido)."; PR.getCell(`B${rr+8}`).font=F({italic:true,size:8,color:C.gray});
  await img(PR,svgHBar(R.prio.slice(0,12).map(p=>({label:p.nombre,value:p.idx})),{title:"Equipos por indice de prioridad (Top 12)",w:420}),1,rr+10,420,250);

  // ---------- FALLAS ----------
  if(hasFallas){
  let FA=newSheet("Fallas");
  [26,10,11,9,9,3,3,22,9,11,11].forEach((w,i)=>FA.getColumn(i+2).width=w);
  bar(FA,2,"FALLAS Y TIEMPO FUERA DE SERVICIO"); sub(FA,3,"Causas, horas perdidas, evolucion por mes y equipos que mas fallan.");
  FA.getCell("B5").value="Causas (Pareto)"; FA.getCell("B5").font=F({bold:true,color:C.carbon});
  head(FA,6,["Causa","N° fallas","Horas","% horas","% acum"]); rr=7;
  R.pareto.forEach((p,i)=>{const bg=i<R.corte80?C.yellowbg:null; td(FA,rr,2,p.causa,{bg}); td(FA,rr,3,p.n,{align:"center",bg}); td(FA,rr,4,p.h,{align:"center",bg}); td(FA,rr,5,(p.pct*100).toFixed(1)+" %",{align:"center",bg}); td(FA,rr,6,(p.acum*100).toFixed(1)+" %",{align:"center",bg}); rr++;});
  FA.getCell("I5").value="Fallas y preventivos por mes"; FA.getCell("I5").font=F({bold:true,color:C.carbon});
  head(FA,6,["Mes","Fallas","Horas","Prev."],9); r2=7;
  for(const m of R.mesData){td(FA,r2,9,m.lab);td(FA,r2,10,m.n,{align:"center"});td(FA,r2,11,m.h,{align:"center"});td(FA,r2,12,m.p,{align:"center"}); r2++;}
  const topR=Math.max(rr,r2)+2;
  FA.getCell(`B${topR}`).value="Equipos que mas fallaron (Top 10)"; FA.getCell(`B${topR}`).font=F({bold:true,color:C.carbon});
  head(FA,topR+1,["Equipo · Ubicacion","Fallas","Horas","MTBF(d)","MTTR(h)","Disp."]); r2=topR+2;
  for(const e of R.topEq.slice(0,10)){td(FA,r2,2,`${e.nombre} · ${e.ubic}`);td(FA,r2,3,e.n,{align:"center"});td(FA,r2,4,e.h,{align:"center"});td(FA,r2,5,e.mtbf,{align:"center"});td(FA,r2,6,e.mttr,{align:"center"});td(FA,r2,7,(e.disp*100).toFixed(1)+"%",{align:"center",size:8}); r2++;}
  await img(FA,svgPareto(R.pareto.map(p=>({label:p.causa,value:p.h,cum:p.acum})),{title:"Pareto de causas",w:380,h:250}),1,r2+1,380,250);
  await img(FA,svgHBar(R.ubicFail.map(u=>({label:u.u,value:u.h})),{title:"Horas fuera por ubicacion",color:C.danger,w:330}),8,13,330,230);
  }

  // ---------- CONSUMIBLE Y REPUESTOS ----------
  if(hasConsSheet){
  let CO=newSheet("Consumible y repuestos");
  [14,20,11,10,13,13,13,3,20,10,10,12].forEach((w,i)=>CO.getColumn(i+2).width=w);
  bar(CO,2,`${R.consNom.toUpperCase()} Y REPUESTOS`); sub(CO,3,`Consumo, equipos sospechosos por consumo repetido y repuestos mas usados.`);
  let ck=2; if(hasCons){kpi(CO,ck,5,R.consNom.toUpperCase(),R.cons_tot,R.consUni+" total",C.amber2);ck+=3; kpi(CO,ck,5,"CON RECARGA",R.n_recarga,"equipos");ck+=3; kpi(CO,ck,5,"SOSPECHOSOS",R.susp.length,`${R.kg_susp} ${R.consUni}`,C.danger);ck+=3;} if(hasReps){kpi(CO,ck,5,"TIPOS REPUESTO",R.repRank.length,"distintos");}
  rr=12; r2=12;
  if(hasCons){ CO.getCell("B10").value=`Equipos que recibieron ${R.consNom.toLowerCase()}`; CO.getCell("B10").font=F({bold:true,color:C.carbon});
    head(CO,11,["Equipo","Ubicacion",R.consUni,"Recargas","¿Sosp.?"]);
    for(const c of R.consumo.slice(0,16)){td(CO,rr,2,c.nombre);td(CO,rr,3,c.ubic);td(CO,rr,4,c.kg,{align:"center"});td(CO,rr,5,c.recargas,{align:"center"});td(CO,rr,6,c.susp?"Si":"No",{align:"center",color:C.white,bg:c.susp?C.danger:C.ok}); rr++;}
    await img(CO,svgHBar(R.consumo.slice(0,12).map(c=>({label:c.nombre,value:c.kg})),{title:R.consNom+" por equipo",w:330}),1,rr+1,330,230); }
  if(hasReps){ CO.getCell("J10").value="Repuestos mas usados (Top 10)"; CO.getCell("J10").font=F({bold:true,color:C.carbon});
    head(CO,11,["Repuesto","Veces","Equipos","Ultimo uso"],10);
    for(const rp of R.repRank.slice(0,10)){td(CO,r2,10,rp.r);td(CO,r2,11,rp.n,{align:"center"});td(CO,r2,12,rp.eq,{align:"center"});td(CO,r2,13,rp.ult,{align:"center"}); r2++;}
    await img(CO,svgHBar(R.repRank.map(x=>({label:x.r,value:x.n})),{title:"Repuestos mas usados",color:C.amber2,w:330}),9,22,330,230); }
  }

  // ---------- COSTOS ----------
  if(R.costos){ const K=R.costos; const pc=(x)=>K.total?K.total&&x/K.total:0;
    let CS=newSheet("Costos");
    [30,12,12,10,3,30,12,12,10,10,10,10].forEach((w,i)=>CS.getColumn(i+2).width=w);
    bar(CS,2,"COSTOS DE MANTENIMIENTO (USD)"); sub(CS,3,`Repuestos y materiales, servicio externo y mano de obra. ${K.n} de ${K.nTot} registros del periodo tienen costo cargado; los demas no entran en los promedios.`);
    kpi(CS,2,5,"TOTAL DEL PERIODO",K.total,"USD"); kpi(CS,5,5,"PREVENTIVO / CORRECTIVO",`${Math.round(pc(K.tPrev)*100)} / ${Math.round(pc(K.tCorr)*100)} %`,"del gasto",C.ink);
    kpi(CS,8,5,"PROM. POR FALLA",K.promFalla==null?"—":K.promFalla,"USD por correctivo",C.danger); kpi(CS,11,5,"PROM. PREVENTIVO",K.promPrev==null?"—":K.promPrev,"USD por preventivo",C.ok);
    const money='"$" #,##0.00';
    CS.getCell("B10").value="En que se gasta"; CS.getCell("B10").font=F({bold:true,color:C.carbon});
    head(CS,11,["Concepto","USD","%"]); let r=12;
    for(const [k,v] of [["Repuestos y materiales",K.rep],["Mano de obra",K.mo],["Servicio externo",K.serv]]){td(CS,r,2,k); td(CS,r,3,v,{align:"right"}).numFmt=money; td(CS,r,4,{formula:`IF(C${15}=0,0,C${r}/C${15})`},{align:"center"}).numFmt="0%"; r++;}
    td(CS,15,2,"Total",{bold:true,bg:C.light}); td(CS,15,3,{formula:"SUM(C12:C14)"},{bold:true,bg:C.light,align:"right"}).numFmt=money; td(CS,15,4,1,{bold:true,bg:C.light,align:"center"}).numFmt="0%";
    if(K.hh){CS.getCell("B16").value=`${K.hh} horas-hombre en total`; CS.getCell("B16").font=F({size:9,italic:true,color:C.gray});}
    CS.getCell("B18").value="Por ubicacion"; CS.getCell("B18").font=F({bold:true,color:C.carbon}); head(CS,19,["Ubicacion","USD","Registros"]);
    r=20; for(const g of K.porGer){td(CS,r,2,g.k); td(CS,r,3,g.t,{align:"right"}).numFmt=money; td(CS,r,4,g.n,{align:"center"}); r++;}
    CS.getCell("G10").value="Equipos mas costosos (Top 10)"; CS.getCell("G10").font=F({bold:true,color:C.carbon}); head(CS,11,["Equipo · Ubicacion","Fallas","Reg.","USD"],7);
    let r2=12; for(const e of K.porEq){td(CS,r2,7,`${e.nombre} · ${e.ubic||""}`); td(CS,r2,8,e.f,{align:"center"}); td(CS,r2,9,e.n,{align:"center"}); td(CS,r2,10,e.t,{align:"right"}).numFmt=money; r2++;}
    if(K.porCausa.length){ r2++; CS.getCell(r2,7).value="Costo de fallas por causa"; CS.getCell(r2,7).font=F({bold:true,color:C.carbon}); r2++; head(CS,r2,["Causa","Fallas","USD"],7); r2++;
      for(const c of K.porCausa){td(CS,r2,7,c.k); td(CS,r2,8,c.n,{align:"center"}); td(CS,r2,9,c.t,{align:"right"}).numFmt=money; r2++;} }
    const yImg=Math.max(r,r2)+1;
    await img(CS,svgVStacked(K.meses.map(m=>({label:m.lab,values:[m.p,m.c,m.o]})),[{name:"Preventivo",color:C.ok},{name:"Correctivo",color:C.danger},{name:"Revision",color:C.gray}],{title:"Costo por mes (USD)",w:360,h:240}),1,yImg,360,240);
    await img(CS,svgHBar(K.porEq.map(e=>({label:e.nombre,value:e.t})),{title:"Equipos mas costosos (USD)",color:C.amber2,w:360,h:240}),6,yImg,360,240);
  }

  // ---------- JORNADAS ----------
  if(hasJorn){
  let JO=newSheet("Jornadas");
  [22,12,12,9,10,15,34].forEach((w,i)=>JO.getColumn(i+2).width=w);
  bar(JO,2,"JORNADAS DE MANTENIMIENTO"); sub(JO,3,"Visitas de la cuadrilla para hacer preventivos seguidos.");
  kpi(JO,2,5,"JORNADAS",R.n_jorn,"visitas"); kpi(JO,5,5,"EQUIPOS ATENDIDOS",R.equipos_atend,"en total"); kpi(JO,8,5,"PROMEDIO",R.n_jorn?(R.equipos_atend/R.n_jorn).toFixed(1):"—","por visita");
  JO.getCell("B10").value="Detalle de jornadas"; JO.getCell("B10").font=F({bold:true,color:C.carbon});
  head(JO,11,["Jornada","Inicio","Fin","Equipos","Cuadrilla","Tipos atendidos"]); rr=12;
  for(const j of R.jorn){td(JO,rr,2,j.nombre);td(JO,rr,3,j.ini,{align:"center"});td(JO,rr,4,j.fin,{align:"center"});td(JO,rr,5,j.equipos,{align:"center"});td(JO,rr,6,j.tec);td(JO,rr,7,j.comp,{size:8}); rr++;}
  JO.getCell(`B${rr+1}`).value="Equipos atendidos por cuadrilla"; JO.getCell(`B${rr+1}`).font=F({bold:true,color:C.carbon});
  head(JO,rr+2,["Cuadrilla","Jornadas","Equipos"]); r2=rr+3;
  for(const t of R.tecRank){td(JO,r2,2,t.t);td(JO,r2,3,t.j,{align:"center"});td(JO,r2,4,t.e,{align:"center"}); r2++;}
  await img(JO,svgHBar(R.jorn.map(j=>({label:j.nombre,value:j.equipos})),{title:"Equipos por jornada",w:360}),1,r2+2,360,230);
  }

  // ---------- AMEF ----------
  if(hasAmef){
  let AM=newSheet("AMEF (NPR)");
  [26,24,10,10,10,9,12].forEach((w,i)=>AM.getColumn(i+2).width=w);
  bar(AM,2,"AMEF · PRIORIZACION POR NPR"); sub(AM,3,"NPR = Severidad x Ocurrencia x Deteccion. Mayor NPR = atender primero (base para DMAIC).");
  head(AM,5,["Modo de falla","Efecto","Sev.","Ocu.","Det.","NPR","Prioridad"]); rr=6;
  for(const a of R.amef){const prl=a.npr>=200?"Alta":(a.npr>=100?"Media":"Baja"); const col=prl==="Alta"?C.danger:(prl==="Media"?C.warn:C.ok); const bg=a.npr>=200?C.yellowbg:null;
    td(AM,rr,2,a.modo,{bg});td(AM,rr,3,a.efecto,{bg});td(AM,rr,4,a.S,{align:"center",bg});td(AM,rr,5,a.O,{align:"center",bg});td(AM,rr,6,a.D,{align:"center",bg});td(AM,rr,7,a.npr,{align:"center",bold:true,bg});td(AM,rr,8,prl,{align:"center",color:C.white,bg:col}); rr++;}
  let acn=0; const tn=R.amef.reduce((s,a)=>s+a.npr,0)||1;
  await img(AM,svgPareto(R.amef.map(a=>{acn+=a.npr;return{label:a.modo,value:a.npr,cum:acn/tn};}),{title:"Pareto de NPR",w:620,h:270,maxItems:12}),1,rr+1,620,270);
  }

  // ---------- GUIA ----------
  let G=newSheet("Guia"); [26,44,30].forEach((w,i)=>G.getColumn(i+2).width=w);
  bar(G,2,"GUIA: TERMINOS EN SIMPLE"); sub(G,3,"Significado de cada indicador.");
  head(G,5,["Termino","En palabras simples","Como leerlo"]); rr=6;
  for(const [a,b,c] of [["Cumplimiento del plan","% de equipos al dia con su preventivo.","Mas alto es mejor."],["MTTR","Horas promedio para reparar una falla.","Mas bajo = mas rapido."],["MTBF","Dias promedio entre fallas.","Mas alto = mas confiable."],["Confiabilidad 30d","Prob. de no fallar en 30 dias.","Mas alto es mejor."],["Indice de prioridad","Criticidad + fallas + horas + vencido en un numero.","Mayor = atender primero."],["Matriz de criticidad","Cruza criticidad con cuanto falla el equipo.","Rojo = critico y repite."],hasFallas?["Pareto","Pocas causas explican la mayoria de las horas.","Ataca las barras altas."]:null,hasAmef?["AMEF / NPR","Severidad x Ocurrencia x Deteccion.","NPR alto = atender primero."]:null,hasCons?["Consumo sospechoso","Equipo con 2+ recargas.","Posible fuga o desgaste."]:null].filter(Boolean)){
    td(G,rr,2,a,{bold:true});td(G,rr,3,b,{wrap:true});td(G,rr,4,c,{color:C.gray,wrap:true}); G.getRow(rr).height=26; rr++;}

  // ---------- DATOS CRUDOS ----------
  const addRaw=(name,rows)=>{const ws=wb.addWorksheet("D_"+name,{views:[{showGridLines:true}]}); if(!rows||!rows.length){ws.getCell("A1").value="Sin datos"; return;} const cols=Object.keys(rows[0]); cols.forEach((k,i)=>{const c=ws.getCell(1,i+1); c.value=k; c.font=F({bold:true,color:C.white}); c.fill=fill(C.carbon); ws.getColumn(i+1).width=Math.min(40,Math.max(10,k.length+2));}); rows.forEach((row,ri)=>cols.forEach((k,ci)=>{ws.getCell(ri+2,ci+1).value=row[k];})); ws.autoFilter={from:{row:1,column:1},to:{row:1,column:cols.length}};};
  if(raw.inventario) addRaw("Inventario",raw.inventario);
  if(raw.historial) addRaw("Historial",raw.historial);
  if(raw.lecturas) addRaw("Lecturas",raw.lecturas);

  return wb;
}


/* SVG -> PNG via canvas (navegador) */
function svgToPng(svg,w,h){return new Promise((resolve,reject)=>{try{const scale=2;const img=new Image();const blob=new Blob([svg],{type:"image/svg+xml;charset=utf-8"});const url=URL.createObjectURL(blob);img.onload=()=>{try{const cv=document.createElement("canvas");cv.width=Math.round(w*scale);cv.height=Math.round(h*scale);const cx=cv.getContext("2d");cx.fillStyle="#fff";cx.fillRect(0,0,cv.width,cv.height);cx.drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(url);cv.toBlob(b=>{const fr=new FileReader();fr.onload=()=>resolve(new Uint8Array(fr.result));fr.onerror=reject;fr.readAsArrayBuffer(b);},"image/png");}catch(e){reject(e);}};img.onerror=(e)=>{URL.revokeObjectURL(url);reject(new Error("svg"));};img.src=url;}catch(e){reject(e);}});}
return {computeReporte,buildHTML,buildWorkbook,svgToPng,C};

})();

function Analisis({ equipos, equiposActivos, atenciones, lecturas, jornadas, onEliminar, onEditar, amef = {}, onAmef = () => {}, area, verCostos = false, costos = {} }) {
  const usaRefReg = !area || area.usaRefrigerante;
  const usaConsReg = !!(area && area.usaConsumible);
  const consNom = area?.consumibleNombre || "Consumible";
  const consUni = area?.consumibleUnidad || "";
  const kpiConsLabel = usaRefReg ? "Refrigerante consumido" : `${consNom} usado`;
  const kpiConsUnidad = usaRefReg ? " kg" : (consUni ? " " + consUni : "");
  const eqAct = equiposActivos || equipos;
  const nombre = (id) => equipos.find((e) => e.id === id)?.nombre || "—";
  const areaEq = (id) => { const e = equipos.find((x) => x.id === id); return e ? gerenciaDe(e) : "—"; };
  const equipoDe = (id) => equipos.find((e) => e.id === id);

  /* ---- período de análisis ---- */
  const [periodo, setPeriodo] = useState("90");
  const [filtroHist, setFiltroHist] = useState("todas");
  const PERIODOS = [["30", "Últimos 30 días"], ["90", "Últimos 90 días"], ["anio", "Este año"], ["todo", "Todo el historial"]];
  const desde = useMemo(() => {
    if (periodo === "todo") return null;
    if (periodo === "anio") return new Date().getFullYear() + "-01-01";
    return new Date(Date.now() - (+periodo) * 86400000).toISOString().slice(0, 10);
  }, [periodo]);
  const atFiltradas = useMemo(
    () => (desde ? atenciones.filter((a) => a.fecha >= desde) : atenciones),
    [atenciones, desde]
  );
  const etiquetaPeriodo = PERIODOS.find(([k]) => k === periodo)[1].toLowerCase();

  const fallas = atFiltradas.filter((a) => a.tipo === "correctiva");
  const preventivas = atFiltradas.filter((a) => a.tipo === "preventiva");

  /* ---- resumen ejecutivo ---- */
  const horasFueraTotal = fallas.reduce((s, a) => s + (+a.horasFuera || 0), 0);
  const gasTotal = atFiltradas.reduce((s, a) => s + (+a.kgGas || 0), 0);
  const disps = equipos.map((e) => indicadoresEquipo(e, atenciones, lecturas || []).disp90).filter(Number.isFinite);
  const dispProm = disps.length ? disps.reduce((s, d) => s + d, 0) / disps.length : NaN;

  /* ---- Pareto ---- */
  /* G y D del AMEF vienen de Supabase vía props (amef / onAmef) */
  const oScore = (n) => (n >= 16 ? 10 : n >= 11 ? 9 : n >= 7 ? 8 : n >= 5 ? 7 : n >= 4 ? 6 : n >= 3 ? 5 : n >= 2 ? 4 : n >= 1 ? 2 : 1);
  const gSugerida = (avgH) => (avgH >= 48 ? 9 : avgH >= 24 ? 8 : avgH >= 12 ? 7 : avgH >= 6 ? 6 : avgH >= 3 ? 5 : avgH >= 1 ? 4 : 3);

  const pareto = useMemo(() => {
    const acc = {};
    fallas.forEach((a) => {
      const c = a.causa || "(sin causa)";
      if (!acc[c]) acc[c] = { n: 0, horas: 0 };
      acc[c].n += 1;
      acc[c].horas += +a.horasFuera || 0;
    });
    const items = Object.entries(acc).sort((a, b) => b[1].horas - a[1].horas);
    const totalH = items.reduce((s, [, v]) => s + v.horas, 0);
    let acum = 0;
    return { totalH, items: items.map(([causa, v]) => { acum += v.horas; return { causa, ...v, pctH: totalH ? v.horas / totalH : 0, pctAcum: totalH ? acum / totalH : 0 }; }) };
  }, [atFiltradas]);

  /* causas que concentran el ~80 % (principio de Pareto) */
  const corte80 = useMemo(() => {
    let k = 0;
    for (let i = 0; i < pareto.items.length; i++) { k = i + 1; if (pareto.items[i].pctAcum >= 0.8) break; }
    return k;
  }, [pareto]);
  const vitales = pareto.items.slice(0, corte80);

  /* ---- consumo de refrigerante ---- */
  const consumoGas = useMemo(() => {
    const acc = {};
    atFiltradas.forEach((a) => {
      const kg = +a.kgGas || 0;
      if (kg > 0) {
        if (!acc[a.equipoId]) acc[a.equipoId] = { kg: 0, recargas: 0 };
        acc[a.equipoId].kg += kg;
        acc[a.equipoId].recargas += 1;
      }
    });
    return Object.entries(acc).map(([id, v]) => ({ id, ...v })).sort((a, b) => b.kg - a.kg);
  }, [atFiltradas]);
  const maxGas = consumoGas.length ? consumoGas[0].kg : 0;
  const porTipoGas = useMemo(() => {
    const acc = {};
    consumoGas.forEach(({ id, kg }) => {
      const e = equipoDe(id);
      const t = e ? e.refrigerante : "No determinado";
      acc[t] = (acc[t] || 0) + kg;
    });
    return Object.entries(acc).sort((a, b) => b[1] - a[1]);
  }, [consumoGas, equipos]);
  const sospechososFuga = consumoGas.filter((c) => c.recargas >= 2);
  const consumoRepuestos = useMemo(() => {
    const acc = {};
    atFiltradas.forEach((a) => (a.repuestos || []).forEach((r) => {
      const k = String(r).trim(); if (!k) return;
      if (!acc[k]) acc[k] = { n: 0, equipos: new Set(), ultima: "" };
      acc[k].n += 1; acc[k].equipos.add(a.equipoId);
      if (!acc[k].ultima || String(a.fecha) > acc[k].ultima) acc[k].ultima = a.fecha;
    }));
    return Object.entries(acc).map(([r, v]) => ({ repuesto: r, n: v.n, equipos: v.equipos.size, ultima: v.ultima })).sort((a, b) => b.n - a.n);
  }, [atFiltradas]);
  const totalRepuestos = consumoRepuestos.reduce((s, x) => s + x.n, 0);
  const maxRep = consumoRepuestos.length ? consumoRepuestos[0].n : 0;

  /* ---- confiabilidad (MTBF, MTTR, disponibilidad, tasa de fallas) · operación 24 h/día ---- */
  const confia = useMemo(() => {
    let dias;
    if (periodo === "todo") {
      const fs = atenciones.map((a) => a.fecha).filter(Boolean).sort();
      dias = fs.length ? Math.max(1, Math.ceil((Date.now() - new Date(fs[0]).getTime()) / 86400000)) : 90;
    } else if (periodo === "anio") {
      dias = Math.max(1, Math.ceil((Date.now() - new Date(new Date().getFullYear() + "-01-01").getTime()) / 86400000));
    } else dias = +periodo;
    const horasPeriodo = dias * 24;                 // horas por equipo en el período (24 h/día)
    const N = fallas.length;
    const nEq = equipos.length || 1;
    const mttr = N > 0 ? horasFueraTotal / N : null;                 // h por reparación
    const opParque = Math.max(1, nEq * horasPeriodo - horasFueraTotal);
    const mtbf = N > 0 ? opParque / N : null;                        // h de operación por falla
    const disp = mtbf != null ? mtbf / (mtbf + mttr) : null;
    const lambda = mtbf ? 1 / mtbf : null;                           // fallas por hora
    const R30 = lambda != null ? Math.exp(-lambda * 720) : null;     // opera 30 días sin fallar
    const fallasEqAnio = N / nEq / (dias / 365);                     // fallas por equipo al año
    const acc = {};
    fallas.forEach((a) => { if (!acc[a.equipoId]) acc[a.equipoId] = { n: 0, horas: 0 }; acc[a.equipoId].n += 1; acc[a.equipoId].horas += +a.horasFuera || 0; });
    let ac = 0;
    const porEquipo = Object.entries(acc).map(([id, v]) => {
      const opEq = Math.max(1, horasPeriodo - v.horas);
      return { id, n: v.n, horas: v.horas, mtbfEq: opEq / v.n, mttrEq: v.horas / v.n, dispEq: (opEq / v.n) / (opEq / v.n + v.horas / v.n) };
    }).sort((a, b) => b.n - a.n || b.horas - a.horas);
    porEquipo.forEach((e) => { ac += e.n; e.pctAcum = N ? ac / N : 0; });
    let corte = 0; for (let i = 0; i < porEquipo.length; i++) { corte = i + 1; if (porEquipo[i].pctAcum >= 0.8) break; }
    return { dias, N, nEq, mttr, mtbf, disp, lambda, R30, fallasEqAnio, porEquipo, corte };
  }, [atFiltradas, equipos, periodo]);
  const dDias = (h) => (Number.isFinite(h) ? fmt(h / 24, 0) + " d" : "—");

  /* ---- exportar todo a Excel (carga SheetJS desde CDN, sin dependencias) ---- */
  const [exportando, setExportando] = useState(false);
  const [expFmt, setExpFmt] = useState(null);
  const cargarXLSX = () => new Promise((resolve, reject) => {
    if (window.XLSX) return resolve(window.XLSX);
    const sc = document.createElement("script");
    sc.src = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
    sc.onload = () => resolve(window.XLSX);
    sc.onerror = () => reject(new Error("No se pudo cargar la librería de Excel (revisa tu conexión)."));
    document.body.appendChild(sc);
  });
  const exportarExcel = async () => {
    if (!equipos.length) { alert("Los datos aún no han cargado desde la nube. Espera a que la app muestre \"En línea · sincronizado\" arriba y vuelve a intentar."); return; }
    setExportando(true);
    try {
      const XLSX = await cargarXLSX();
      const areaDe = (id) => { const e = equipoDe(id); return e ? gerenciaDe(e) : ""; };
      const fAll = atenciones.filter((a) => a.tipo === "correctiva");
      const pAll = atenciones.filter((a) => a.tipo === "preventiva");
      const nEq = equipos.length;
      const horasFueraAll = fAll.reduce((s, a) => s + (+a.horasFuera || 0), 0);
      const gasAll = atenciones.reduce((s, a) => s + (+a.kgGas || 0), 0);
      const fechas = atenciones.map((a) => a.fecha).filter(Boolean).sort();
      const dias = fechas.length ? Math.max(1, Math.ceil((Date.now() - new Date(fechas[0]).getTime()) / 86400000)) : 1;
      const horasP = dias * 24;
      const N = fAll.length;
      const mttr = N ? horasFueraAll / N : 0;
      const mtbf = N ? Math.max(1, nEq * horasP - horasFueraAll) / N : 0;
      const disp = mtbf ? mtbf / (mtbf + mttr) : 0;
      const crit = { A: 0, B: 0, C: 0 };
      equipos.forEach((e) => { crit[e.criticidad] = (crit[e.criticidad] || 0) + 1; });

      const inv = eqAct.slice().sort((a, b) => gerenciaDe(a).localeCompare(gerenciaDe(b)) || String(a.nombre).localeCompare(String(b.nombre))).map((e) => ({ "Área/Gerencia": gerenciaDe(e), "Código": e.nombre, "Ubicación": e.ubicacion, "Tipo": e.tipo, "Capacidad": e.capacidad, "Serial": e.serial, "Refrigerante": e.refrigerante, "Criticidad": e.criticidad, "Frecuencia (días)": e.intervaloDias, "Último preventivo": e.ultimoPrev, "Temp mín": e.tempMin, "Temp máx": e.tempMax }));
      const hist = atenciones.slice().sort((a, b) => areaDe(a.equipoId).localeCompare(areaDe(b.equipoId)) || String(b.fecha).localeCompare(String(a.fecha))).map((a) => ({ "Fecha": a.fecha, "Área": areaDe(a.equipoId), "Equipo": nombre(a.equipoId), "Tipo": a.tipo === "preventiva" ? "Preventivo" : a.tipo === "revision" ? "Revisión" : "Falla", "Causa": a.causa, "Horas fuera": a.horasFuera, "Kg gas": a.kgGas, "Presión (psi)": a.presion || "", "Técnico": a.tecnico, "Nota": a.nota, "Tareas del checklist": (a.tareas || []).join(" · "), "Repuestos": (a.repuestos || []).join(" · ") }));
      const resumen = [
        { "Indicador": "Total de equipos", "Valor": nEq },
        { "Indicador": "Criticidad A", "Valor": crit.A || 0 },
        { "Indicador": "Criticidad B", "Valor": crit.B || 0 },
        { "Indicador": "Criticidad C", "Valor": crit.C || 0 },
        { "Indicador": "Fallas registradas", "Valor": N },
        { "Indicador": "Preventivos registrados", "Valor": pAll.length },
        { "Indicador": "Horas fuera de servicio (total)", "Valor": horasFueraAll },
        { "Indicador": "MTBF del parque (días)", "Valor": (mtbf / 24).toFixed(0) },
        { "Indicador": "MTTR (horas)", "Valor": mttr.toFixed(1) },
        { "Indicador": "Disponibilidad del parque", "Valor": (disp * 100).toFixed(1) + " %" },
        { "Indicador": "Refrigerante consumido (kg)", "Valor": gasAll.toFixed(2) },
        { "Indicador": "Período cubierto (días)", "Valor": dias },
        { "Indicador": "Generado", "Valor": new Date().toLocaleString("es-VE") },
      ];
      const cAcc = {};
      fAll.forEach((a) => { const c = a.causa || "Otra"; if (!cAcc[c]) cAcc[c] = { n: 0, h: 0 }; cAcc[c].n++; cAcc[c].h += +a.horasFuera || 0; });
      const totalH = Object.values(cAcc).reduce((s, v) => s + v.h, 0) || 1;
      let acH = 0;
      const pareto = Object.entries(cAcc).sort((a, b) => b[1].h - a[1].h).map(([c, v]) => { acH += v.h; return { "Causa": c, "N° fallas": v.n, "Horas fuera": v.h, "% del total": ((v.h / totalH) * 100).toFixed(1) + " %", "% acumulado": ((acH / totalH) * 100).toFixed(1) + " %" }; });
      const eAcc = {};
      fAll.forEach((a) => { if (!eAcc[a.equipoId]) eAcc[a.equipoId] = { n: 0, h: 0 }; eAcc[a.equipoId].n++; eAcc[a.equipoId].h += +a.horasFuera || 0; });
      const reinc = Object.entries(eAcc).sort((a, b) => areaDe(a[0]).localeCompare(areaDe(b[0])) || b[1].n - a[1].n || b[1].h - a[1].h).map(([id, v]) => { const opEq = Math.max(1, horasP - v.h); const mb = opEq / v.n; const mt = v.h / v.n; return { "Equipo": nombre(id), "Área": areaDe(id), "N° fallas": v.n, "Horas fuera": v.h, "MTBF (días)": (mb / 24).toFixed(0), "MTTR (h)": mt.toFixed(1), "Disponibilidad": ((mb / (mb + mt)) * 100).toFixed(1) + " %" }; });
      const gAcc = {};
      atenciones.forEach((a) => { if ((+a.kgGas || 0) > 0) { if (!gAcc[a.equipoId]) gAcc[a.equipoId] = { kg: 0, r: 0 }; gAcc[a.equipoId].kg += +a.kgGas; gAcc[a.equipoId].r++; } });
      const gas = Object.entries(gAcc).sort((a, b) => areaDe(a[0]).localeCompare(areaDe(b[0])) || b[1].kg - a[1].kg).map(([id, v]) => ({ "Equipo": nombre(id), "Área": areaDe(id), "Kg totales": +v.kg.toFixed(2), "N° recargas": v.r, "¿Sospechoso de fuga?": v.r >= 2 ? "Sí" : "No" }));
      const repInv = consumoRepuestos.map((x) => ({ "Repuesto": x.repuesto, "Veces usado": x.n, "N° de equipos": x.equipos, "Último uso": x.ultima }));

      /* --- estado del mantenimiento (cumplimiento del plan) --- */
      const hoyMs = Date.now();
      let alDia = 0, vencidos = 0;
      const vencAreas = {};
      equipos.forEach((e) => {
        const d = e.ultimoPrev ? Math.floor((hoyMs - new Date(e.ultimoPrev).getTime()) / 86400000) : null;
        const venc = d != null && +e.intervaloDias > 0 && d > +e.intervaloDias;
        if (venc) { vencidos++; vencAreas[gerenciaDe(e)] = (vencAreas[gerenciaDe(e)] || 0) + 1; } else alDia++;
      });
      const cumpl = nEq ? (alDia / nEq) * 100 : 0;
      const porTipo = {}; equipos.forEach((e) => { porTipo[e.tipo] = (porTipo[e.tipo] || 0) + 1; });
      const estado = [
        { "Indicador": "Equipos totales", "Valor": nEq },
        { "Indicador": "Dentro de plazo de preventivo", "Valor": alDia },
        { "Indicador": "Con preventivo vencido", "Valor": vencidos },
        { "Indicador": "Cumplimiento del plan", "Valor": cumpl.toFixed(1) + " %" },
        { "Indicador": "Criticidad A / B / C", "Valor": `${crit.A || 0} / ${crit.B || 0} / ${crit.C || 0}` },
      ];
      Object.entries(porTipo).sort((a, b) => b[1] - a[1]).forEach(([t, n]) => estado.push({ "Indicador": "Tipo: " + t, "Valor": n }));
      const areasVenc = Object.entries(vencAreas).sort((a, b) => b[1] - a[1]).map(([g, n]) => ({ "Área/Gerencia": g, "Equipos vencidos": n }));

      /* --- confiabilidad --- */
      const lambda = mtbf ? 1 / mtbf : 0;                 // fallas por hora
      const R30 = lambda ? Math.exp(-lambda * 720) : 1;   // opera 30 días sin fallar
      const confiab = [
        { "Indicador": "MTBF del parque (días)", "Valor": (mtbf / 24).toFixed(0) },
        { "Indicador": "MTTR (horas)", "Valor": mttr.toFixed(1) },
        { "Indicador": "Disponibilidad", "Valor": (disp * 100).toFixed(1) + " %" },
        { "Indicador": "Tasa de fallas λ (por 1.000 h)", "Valor": (lambda * 1000).toFixed(3) },
        { "Indicador": "Confiabilidad a 30 días R(t)", "Valor": (R30 * 100).toFixed(1) + " %" },
        { "Indicador": "Fallas registradas", "Valor": N },
        { "Indicador": "Horas fuera de servicio (total)", "Valor": horasFueraAll },
        { "Indicador": "Período cubierto (días)", "Valor": dias },
      ];

      /* --- jornadas --- */
      const jorn = (jornadas || []).slice().sort((a, b) => String(b.fechaInicio).localeCompare(String(a.fechaInicio))).map((j) => { const dg = j.desglose; const tp = Array.isArray(dg) ? dg : (dg && dg.tipo) || []; const cp = mergeCap((dg && !Array.isArray(dg) && dg.cap) || []); return ({ "Área/Gerencia": j.gerencia, "Fecha inicio": j.fechaInicio, "Fecha fin": j.fechaFin, "Equipos atendidos": j.equiposAtendidos, "Técnico/cuadrilla": j.tecnico, "Observación": j.nota, "Desglose por tipo": tp.map((d) => `${d.tipo}: ${d.n}`).join(" · "), "Desglose por capacidad": cp.map((c) => `${c.n} de ${c.capacidad}`).join(" · ") }); });

      /* --- lecturas de temperatura --- */
      const lect = (lecturas || []).slice().sort((a, b) => areaDe(a.equipoId).localeCompare(areaDe(b.equipoId)) || String(b.fecha).localeCompare(String(a.fecha))).map((l) => ({ "Fecha": l.fecha, "Área": areaDe(l.equipoId), "Equipo": nombre(l.equipoId), "Temperatura (°C)": l.valor, "¿Fuera de rango?": l.fuera ? "Sí" : "No", "Técnico": l.tecnico }));

      const wb = XLSX.utils.book_new();
      const add = (rows, name) => {
        const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ "—": "Sin datos" }]);
        if (rows.length && ws["!ref"]) {
          ws["!autofilter"] = { ref: ws["!ref"] };                 // filtro por columnas (incluida el área)
          const cols = Object.keys(rows[0]).map((k) => ({ wch: Math.min(40, Math.max(k.length + 2, ...rows.slice(0, 60).map((r) => String(r[k] ?? "").length + 2))) }));
          ws["!cols"] = cols;
        }
        XLSX.utils.book_append_sheet(wb, ws, name);
      };
      add(resumen, "Resumen");
      add(estado, "Estado mantenimiento");
      add(areasVenc, "Áreas con vencidos");
      add(inv, "Inventario");
      add(hist, "Fallas y preventivos");
      add(pareto, "Pareto causas");
      add(confiab, "Confiabilidad");
      add(reinc, "Equipos reincidentes");
      add(gas, "Consumo refrigerante");
      add(repInv, "Repuestos utilizados");
      add(jorn, "Jornadas");
      add(lect, "Lecturas temperatura");
      XLSX.writeFile(wb, "TPM_FMO_reporte_" + hoy() + ".xlsx");
    } catch (e) {
      alert("No se pudo exportar: " + e.message);
    }
    setExportando(false);
  };

  /* ---- exportar REPORTE representativo (PDF / Excel con marca y gráficas) ---- */
  const cargarExcelJS = () => new Promise((resolve, reject) => {
    if (window.ExcelJS) return resolve(window.ExcelJS);
    const sc = document.createElement("script");
    sc.src = "https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js";
    sc.onload = () => resolve(window.ExcelJS);
    sc.onerror = () => reject(new Error("No se pudo cargar la librería de Excel (revisa tu conexión)."));
    document.body.appendChild(sc);
  });
  const construirCtx = () => {
    const mapE = (e) => ({ id: e.id, nombre: e.nombre, gerencia: gerenciaDe(e), tipo: e.tipo, criticidad: e.criticidad, intervaloDias: e.intervaloDias, ultimoPrev: e.ultimoPrev, refrigerante: e.refrigerante });
    const mapA = (a) => ({ costo: verCostos && costos[a.id] ? costos[a.id] : null, equipoId: a.equipoId, _nombre: nombre(a.equipoId), _gerencia: areaEq(a.equipoId), tipo: a.tipo, causa: a.causa, horasFuera: a.horasFuera, kgGas: a.kgGas, fecha: a.fecha, repuestos: a.repuestos || [] });
    const mapJ = (j) => { const dg = j.desglose; const tp = Array.isArray(dg) ? dg : ((dg && dg.tipo) || []); return { gerencia: j.gerencia, fechaInicio: j.fechaInicio, fechaFin: j.fechaFin, equiposAtendidos: j.equiposAtendidos, tecnico: j.tecnico, desgloseTipos: tp }; };
    const cacc = {}; atFiltradas.filter((a) => a.tipo === "correctiva").forEach((a) => { const c = a.causa || "(sin causa)"; (cacc[c] = cacc[c] || { n: 0, h: 0 }); cacc[c].n++; cacc[c].h += +a.horasFuera || 0; });
    const amefRows = Object.entries(cacc).map(([c, v]) => { const o = oScore(v.n); const sc = amef[c] || {}; const g = sc.g || gSugerida(v.n ? v.h / v.n : 0); const d = sc.d || 5; return { modo: c, efecto: "Parada / baja capacidad", S: g, O: o, D: d }; });
    return { area: { nombre: (area && area.nombre) || "Área", usaRefrigerante: usaRefReg, consumibleNombre: consNom, consumibleUnidad: consUni, termino: (area && area.termino) || "equipo" }, corteISO: new Date().toISOString().slice(0, 10), equipos: eqAct.map(mapE), atenciones: atFiltradas.map(mapA), jornadas: (jornadas || []).map(mapJ), amefRows };
  };
  const exportarReportePDF = () => {
    if (!equipos.length) { alert("Los datos aún no han cargado. Espera a que la app muestre \"En línea · sincronizado\" y vuelve a intentar."); return; }
    try {
      const R = MantaReporte.computeReporte(construirCtx());
      const html = MantaReporte.buildHTML(R);
      const ifr = document.createElement("iframe");
      ifr.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
      document.body.appendChild(ifr);
      const doc = ifr.contentWindow.document; doc.open(); doc.write(html); doc.close();
      const go = () => { try { ifr.contentWindow.focus(); ifr.contentWindow.print(); } catch (e) {} setTimeout(() => { try { document.body.removeChild(ifr); } catch (e) {} }, 1500); };
      setTimeout(go, 500);
    } catch (e) { alert("No se pudo generar el PDF: " + e.message); }
  };
  const exportarReporteExcel = async () => {
    if (!equipos.length) { alert("Los datos aún no han cargado. Espera a que la app muestre \"En línea · sincronizado\" y vuelve a intentar."); return; }
    setExpFmt("excel");
    try {
      const ExcelJS = await cargarExcelJS();
      const R = MantaReporte.computeReporte(construirCtx());
      const areaDe = (id) => { const e = equipoDe(id); return e ? gerenciaDe(e) : ""; };
      const raw = {
        inventario: eqAct.map((e) => ({ "Ubicación": gerenciaDe(e), "Código": e.nombre, "Tipo": e.tipo, "Criticidad": e.criticidad, "Frecuencia (días)": e.intervaloDias, "Último preventivo": e.ultimoPrev, "Consumible/gas": e.refrigerante })),
        historial: atenciones.map((a) => ({ "Fecha": a.fecha, "Ubicación": areaDe(a.equipoId), "Equipo": nombre(a.equipoId), "Tipo": a.tipo === "preventiva" ? "Preventivo" : a.tipo === "revision" ? "Revisión" : "Falla", "Causa": a.causa, "Horas fuera": a.horasFuera, "Consumo": a.kgGas, "Técnico": a.tecnico, "Repuestos": (a.repuestos || []).join(" · ") })),
        lecturas: (lecturas || []).map((l) => ({ "Fecha": l.fecha, "Equipo": nombre(l.equipoId), "Valor": l.valor, "¿Fuera de rango?": l.fuera ? "Sí" : "No", "Técnico": l.tecnico })),
      };
      const wb = await MantaReporte.buildWorkbook(R, ExcelJS, MantaReporte.svgToPng, raw);
      const buf = await wb.xlsx.writeBuffer();
      const blob = new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "Mantta_reporte_" + hoy() + ".xlsx"; document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch (e) { alert("No se pudo exportar a Excel: " + e.message); }
    setExpFmt(null);
  };

  if (!equipos.length)
    return (
      <div style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: 24 }}>
        <p style={{ fontFamily: display, fontSize: 22, fontWeight: 600, margin: "0 0 8px", textTransform: "uppercase" }}>Sin equipos cargados</p>
        <p style={{ color: T.inkSoft, margin: 0 }}>Carga tus equipos en la pestaña EQUIPOS (o usa el botón de datos de ejemplo en el Tablero) para ver el estado del mantenimiento. Las fallas, preventivos y lecturas que registres alimentarán el análisis completo.</p>
      </div>
    );

  /* ---- gráfico de Pareto en SVG: barras + curva acumulada ---- */
  const items = pareto.items;
  /* para el gráfico: muestra las causas vitales + agrupa la cola trivial en una sola barra "Otras (n)" para que no se aplasten. La tabla de abajo sí lista todo el detalle. */
  const MAXBARS = 9;
  const headN = Math.max(MAXBARS - 1, corte80);
  const cItems = items.length > headN + 1
    ? (() => {
        const head = items.slice(0, headN);
        const tail = items.slice(headN);
        const th = tail.reduce((s, it) => s + it.horas, 0);
        const tn = tail.reduce((s, it) => s + it.n, 0);
        return [...head, { causa: `Otras (${tail.length})`, n: tn, horas: th, pctH: pareto.totalH ? th / pareto.totalH : 0, pctAcum: 1, otras: true }];
      })()
    : items;
  const W = 660, H = 300, PAD = { l: 46, r: 46, t: 16, b: 78 };
  const plotW = W - PAD.l - PAD.r, plotH = H - PAD.t - PAD.b;
  const maxH = cItems.length ? Math.max.apply(null, cItems.map((it) => it.horas)) : 1;
  const bw = cItems.length ? Math.min(70, (plotW / cItems.length) * 0.62) : 0;
  const xc = (i) => PAD.l + (cItems.length === 1 ? plotW / 2 : (i + 0.5) * (plotW / cItems.length));
  const yBar = (h) => PAD.t + (1 - h / maxH) * plotH;
  const yPct = (p) => PAD.t + (1 - p) * plotH;
  const curva = cItems.map((it, i) => `${i ? "L" : "M"}${xc(i).toFixed(1)},${yPct(it.pctAcum).toFixed(1)}`).join(" ");
  const abreviar = (s) => (s.length > 14 ? s.slice(0, 13) + "…" : s);

  const KPI = ({ etiqueta, valor, color, detalle }) => (
    <div style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: "12px 16px", flex: 1, minWidth: 150 }}>
      <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em", color: T.inkSoft }}>{etiqueta}</div>
      <div style={{ fontFamily: mono, fontSize: 26, fontWeight: 700, color: color || T.ink, lineHeight: 1.2 }}>{valor}</div>
      {detalle && <div style={{ fontSize: 11, color: T.inkSoft }}>{detalle}</div>}
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <EstadoMantenimiento equipos={eqAct} atenciones={atenciones} lecturas={lecturas} jornadas={jornadas} />

      {/* ------- resumen ejecutivo ------- */}
      <section>
        <h2 style={h2Style}>
          Resumen del área
          <Ayuda texto="Vista gerencial de un vistazo: cuántas fallas ha habido, cuánto tiempo de equipos caídos costaron, cómo está la disponibilidad promedio del parque (últimos 90 días) y cuánto refrigerante se ha consumido en total." />
        </h2>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginBottom: 10 }}>
          <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: T.inkSoft }}>Período de análisis:</span>
          <select style={{ ...inputStyle, width: "auto", minWidth: 170 }} value={periodo} onChange={(e) => setPeriodo(e.target.value)}>
            {PERIODOS.map(([k, lbl]) => <option key={k} value={k}>{lbl}</option>)}
          </select>
          <Ayuda texto="Todos los gráficos e indicadores de esta pestaña se calculan solo con las atenciones del período elegido. Analizar por períodos evita que los problemas viejos ya resueltos escondan los patrones actuales: el Pareto de este trimestre puede ser distinto al del año completo — y ambos cuentan una historia útil." />
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <KPI etiqueta="Fallas registradas" valor={fallas.length} color={fallas.length > 0 ? T.danger : T.ok} detalle={`${preventivas.length} preventivo${preventivas.length === 1 ? "" : "s"} ejecutado${preventivas.length === 1 ? "" : "s"}`} />
          <KPI etiqueta="Horas fuera de servicio" valor={fmt(horasFueraTotal) + " h"} color={T.orange} detalle={"por fallas · " + etiquetaPeriodo} />
          <KPI etiqueta="Disponibilidad promedio" valor={pct(dispProm)} color={colorDisp(dispProm)} detalle="parque completo · 90 días" />
          {(usaRefReg || usaConsReg) && (
            <KPI etiqueta={kpiConsLabel} valor={fmt(gasTotal, 2) + kpiConsUnidad} color={gasTotal > 0 ? "#9A7503" : T.ink} detalle={`${etiquetaPeriodo} · ${consumoGas.reduce((s, c) => s + c.recargas, 0)} ${usaRefReg ? "recarga" : "registro"}${consumoGas.reduce((s, c) => s + c.recargas, 0) === 1 ? "" : "s"}`} />
          )}
        </div>
      </section>

      {/* ------- Pareto ------- */}
      <section style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: 16 }}>
        <h2 style={h2Style}>
          Diagrama de Pareto · causas de falla
          <Ayuda texto="Diagrama de Pareto clásico: las barras son las horas fuera de servicio por causa (ordenadas de mayor a menor) y la línea naranja es el porcentaje acumulado. El principio 80/20 dice que pocas causas (las 'vitales') concentran la mayor parte del daño: donde la línea cruza el 80 % está la frontera entre lo vital y lo trivial." />
        </h2>
        {!items.length ? (
          <p style={{ color: T.inkSoft, margin: 0 }}>Sin fallas en el período seleccionado — solo preventivos o ninguna atención. Buena señal (o amplía el período).</p>
        ) : (
          <>
            <div style={{ overflowX: "auto" }}>
              <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", minWidth: 500, display: "block" }} role="img" aria-label="Diagrama de Pareto de causas de falla">
                {/* rejilla y eje izquierdo (horas) */}
                {[0, 0.25, 0.5, 0.75, 1].map((f) => (
                  <g key={f}>
                    <line x1={PAD.l} y1={PAD.t + (1 - f) * plotH} x2={W - PAD.r} y2={PAD.t + (1 - f) * plotH} stroke={T.line} strokeWidth="1" />
                    <text x={PAD.l - 6} y={PAD.t + (1 - f) * plotH + 4} textAnchor="end" fontSize="11" fontFamily={mono} fill={T.inkSoft}>{fmt(maxH * f, 0)}</text>
                  </g>
                ))}
                <text x={12} y={PAD.t + plotH / 2} fontSize="11" fontFamily={body} fill={T.inkSoft} transform={`rotate(-90 12 ${PAD.t + plotH / 2})`} textAnchor="middle">Horas fuera</text>
                {/* eje derecho (% acumulado) */}
                {[0, 0.5, 0.8, 1].map((f) => (
                  <text key={f} x={W - PAD.r + 6} y={yPct(f) + 4} textAnchor="start" fontSize="11" fontFamily={mono} fill={f === 0.8 ? T.orange : T.inkSoft} fontWeight={f === 0.8 ? "700" : "400"}>{(f * 100).toFixed(0)}%</text>
                ))}
                {/* línea 80 % */}
                <line x1={PAD.l} y1={yPct(0.8)} x2={W - PAD.r} y2={yPct(0.8)} stroke={T.orange} strokeWidth="1.5" strokeDasharray="6 4" opacity="0.7" />
                {/* barras */}
                {cItems.map((it, i) => (
                  <g key={it.causa}>
                    <rect x={xc(i) - bw / 2} y={yBar(it.horas)} width={bw} height={PAD.t + plotH - yBar(it.horas)} rx="3"
                      fill={i < corte80 ? T.danger : T.steel} opacity={i < corte80 ? 0.9 : 0.55} />
                    <text x={xc(i)} y={yBar(it.horas) - 5} textAnchor="middle" fontSize="11" fontFamily={mono} fill={T.ink} fontWeight="600">{fmt(it.horas, 0)}</text>
                    <text x={xc(i)} y={PAD.t + plotH + 16} textAnchor="middle" fontSize="10.5" fontFamily={body} fill={T.inkSoft} transform={`rotate(-28 ${xc(i)} ${PAD.t + plotH + 16})`}>{abreviar(it.causa)}</text>
                  </g>
                ))}
                {/* curva acumulada */}
                <path d={curva} fill="none" stroke={T.orange} strokeWidth="2.5" />
                {cItems.map((it, i) => (
                  <g key={"p" + i}>
                    <circle cx={xc(i)} cy={yPct(it.pctAcum)} r="4.5" fill={T.orange} stroke="#fff" strokeWidth="1.5" />
                    <text x={xc(i)} y={yPct(it.pctAcum) - 8} textAnchor="middle" fontSize="10.5" fontFamily={mono} fill={T.orange} fontWeight="700">{(it.pctAcum * 100).toFixed(0)}%</text>
                  </g>
                ))}
              </svg>
            </div>

            {/* interpretación automática */}
            <div style={{ borderLeft: `4px solid ${T.orange}`, background: "rgba(232,93,4,0.06)", borderRadius: "0 8px 8px 0", padding: "10px 14px", margin: "10px 0 14px", fontSize: 13.5, lineHeight: 1.55 }}>
              <strong>Lectura del diagrama:</strong>{" "}
              {items.length === 1
                ? `Toda la pérdida registrada (${fmt(pareto.totalH)} h fuera de servicio) proviene de una sola causa: ${items[0].causa}. Es el foco único de mejora del área.`
                : `${corte80} de ${items.length} causas (el ${((corte80 / items.length) * 100).toFixed(0)} % de los tipos de falla) concentran el ${(vitales[vitales.length - 1].pctAcum * 100).toFixed(0)} % del tiempo perdido — las “pocas vitales” en rojo: ${vitales.map((v) => v.causa).join(", ")}. Atacar esas causas primero produce la mayor recuperación de disponibilidad con el menor esfuerzo; las demás (en azul) son las “muchas triviales”.`}
            </div>

            {/* tabla de detalle */}
            <div style={{ overflowX: "auto" }}>
              <table className="tabla-movil tm-4" style={{ borderCollapse: "collapse", width: "100%", fontFamily: mono, fontSize: 13 }}>
                <thead>
                  <tr style={{ background: "var(--c-overlay,#141414)", color: "#fff", fontFamily: display, fontSize: 13, letterSpacing: "0.04em", textTransform: "uppercase" }}>
                    {["#", "Causa", "Fallas", "Horas fuera", "% del total", "% acumulado"].map((h) => (
                      <th key={h} style={{ padding: "7px 12px", textAlign: "left", whiteSpace: "nowrap" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {items.map((it, i) => (
                    <tr key={it.causa} style={{ background: i < corte80 ? "rgba(193,39,45,0.08)" : i % 2 ? "var(--c-soft2,#F5F7F9)" : "transparent" }}>
                      <td className="tm-oculto" style={td}>{i + 1}</td>
                      <td className="tm-titulo" style={{ ...td, fontFamily: body, fontWeight: i < corte80 ? 600 : 400 }}><span><span className="tm-num">{i + 1}. </span>{it.causa}{i < corte80 ? " ★" : ""}</span></td>
                      <td data-label="Fallas" style={td}>{it.n}</td>
                      <td data-label="Horas" style={td}>{fmt(it.horas)} h</td>
                      <td data-label="% total" style={td}>{(it.pctH * 100).toFixed(1)} %</td>
                      <td data-label="% acum." style={{ ...td, fontWeight: 600, color: it.pctAcum <= 0.8 ? T.danger : T.inkSoft }}>{(it.pctAcum * 100).toFixed(1)} %</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p style={{ fontSize: 12, color: T.inkSoft, margin: "8px 0 0" }}>★ = causas vitales (concentran ~80 % del tiempo perdido). Total: {fmt(pareto.totalH)} h fuera de servicio en {fallas.length} falla{fallas.length === 1 ? "" : "s"}.</p>
          </>
        )}
      </section>

      {/* ------- AMEF / NPR ------- */}
      {pareto.items.length > 0 && (
        <section style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: 16 }}>
          <h2 style={h2Style}>
            AMEF · modos de falla y NPR
            <Ayuda texto="Análisis de Modos y Efectos de Falla. NPR = Gravedad × Ocurrencia × Detección (cada una de 1 a 10). La Ocurrencia (O) sale sola de las fallas registradas; la Gravedad (G) y la Detección (D) las ajustas tú según tu criterio de ingeniería (traen un valor sugerido). Ordena los modos de falla del más crítico al menos. Complementa al Pareto: una falla rara pero grave y difícil de detectar puede ser más prioritaria que una frecuente pero leve." />
          </h2>
          <p style={{ fontSize: 12.5, color: T.inkSoft, margin: "0 0 12px", lineHeight: 1.5 }}>
            NPR = G × O × D. La <strong>Ocurrencia (O)</strong> se calcula de tus fallas registradas; ajusta la <strong>Gravedad (G)</strong> y la <strong>Detección (D)</strong>. Prioridad por color: rojo alta (NPR ≥ 200), ámbar media (100–199), verde baja.
          </p>
          <div style={{ overflowX: "auto" }}>
            <table className="tabla-movil tm-4" style={{ borderCollapse: "collapse", width: "100%", fontSize: 13 }}>
              <thead>
                <tr style={{ background: "var(--c-overlay,#141414)", color: "#fff", fontFamily: display, fontSize: 13, letterSpacing: "0.04em", textTransform: "uppercase" }}>
                  {["Modo de falla", "G", "O", "D", "NPR", "Prioridad"].map((h) => <th key={h} style={td}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {pareto.items.map((it) => {
                  const n = it.n, avgH = n ? it.horas / n : 0, o = oScore(n);
                  const sc = amef[it.causa] || {};
                  const g = sc.g || gSugerida(avgH), d = sc.d || 5;
                  return { causa: it.causa, g, o, d, npr: g * o * d };
                }).sort((a, b) => b.npr - a.npr).map((r) => {
                  const col = r.npr >= 200 ? T.danger : r.npr >= 100 ? T.warn : T.ok;
                  const prio = r.npr >= 200 ? "Alta" : r.npr >= 100 ? "Media" : "Baja";
                  const selStyle = { ...inputStyle, width: 60, padding: "4px 6px", fontFamily: mono };
                  return (
                    <tr key={r.causa} style={{ borderBottom: `1px solid ${T.line}` }}>
                      <td className="tm-titulo" style={{ ...td, fontFamily: body, fontWeight: 600, whiteSpace: "normal", minWidth: 170 }}><span>{r.causa}</span><span className="tm-prio-movil" style={{ fontFamily: body, fontWeight: 700, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.03em", padding: "2px 9px", borderRadius: 999, color: col, border: `1px solid ${col}`, whiteSpace: "nowrap" }}>{prio}</span></td>
                      <td data-label="Gravedad" style={td}><select value={r.g} onChange={(e) => onAmef(r.causa, "g", +e.target.value)} style={selStyle}>{[1,2,3,4,5,6,7,8,9,10].map((v) => <option key={v} value={v}>{v}</option>)}</select></td>
                      <td data-label="Ocurr." style={{ ...td, textAlign: "center", fontFamily: mono, color: T.inkSoft }}><span className="tm-val">{r.o}</span></td>
                      <td data-label="Detecc." style={td}><select value={r.d} onChange={(e) => onAmef(r.causa, "d", +e.target.value)} style={selStyle}>{[1,2,3,4,5,6,7,8,9,10].map((v) => <option key={v} value={v}>{v}</option>)}</select></td>
                      <td data-label="NPR" style={{ ...td, fontFamily: mono, fontWeight: 700, color: col, fontSize: 15 }}>{r.npr}</td>
                      <td className="tm-oculto" style={td}><span style={{ fontFamily: body, fontWeight: 700, fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.03em", padding: "2px 10px", borderRadius: 999, color: col, border: `1px solid ${col}` }}>{prio}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p style={{ fontSize: 12, color: T.inkSoft, margin: "10px 0 0", lineHeight: 1.5 }}>
            La O (Ocurrencia) viene de la frecuencia registrada de cada modo de falla. G (Gravedad del efecto) y D (dificultad de detección) las defines tú; traen un valor sugerido. Tus ajustes se guardan en este dispositivo.
          </p>
        </section>
      )}

      {/* ------- confiabilidad ------- */}
      <section style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: 16 }}>
        <h2 style={h2Style}>
          Confiabilidad del parque
          <Ayuda texto={"Indicadores de ingeniería de confiabilidad calculados de tu historial, con operación de 24 h/día (los equipos trabajan los tres turnos). MTBF = tiempo de operación ÷ número de fallas (cuánto aguanta antes de fallar). MTTR = horas fuera de servicio ÷ número de fallas (cuánto tardas en repararlo). Disponibilidad = MTBF ÷ (MTBF + MTTR). Tasa de fallas λ = 1 ÷ MTBF, y con ella R(t) = e^(−λ·t) es la probabilidad de operar un tiempo t sin fallar. Todo respeta el período seleccionado arriba."} />
        </h2>
        {confia.N === 0 ? (
          <p style={{ color: T.inkSoft, margin: "6px 0 0" }}>Sin fallas registradas en el período — no hay datos para MTBF/MTTR todavía. A medida que se registren fallas, estos indicadores se llenan solos.</p>
        ) : (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginTop: 6 }}>
              <Dato etiqueta="MTBF · parque" valor={dDias(confia.mtbf)} color={T.steel} />
              <Dato etiqueta="MTTR · reparación" valor={`${fmt(confia.mttr, 1)} h`} color={T.steel} />
              <Dato etiqueta="Disponibilidad" valor={pct(confia.disp)} color={colorDisp(confia.disp)} />
              <Dato etiqueta="Confiab. a 30 días" valor={pct(confia.R30)} color={colorDisp(confia.R30)} />
              <Dato etiqueta="Fallas · equipo/año" valor={fmt(confia.fallasEqAnio, 2)} color={confia.fallasEqAnio > 1 ? T.warn : T.ok} />
            </div>
            <p style={{ fontSize: 12.5, color: T.inkSoft, margin: "10px 0 0", lineHeight: 1.6 }}>
              En {confia.dias} días, {confia.N} falla{confia.N === 1 ? "" : "s"} en {confia.nEq} equipos: en promedio cada equipo opera <strong>{dDias(confia.mtbf)}</strong> entre fallas y toma <strong>{fmt(confia.mttr, 1)} h</strong> repararlo, para una disponibilidad del parque de <strong>{pct(confia.disp)}</strong>. λ = {confia.lambda ? fmt(confia.lambda * 1000, 3) : "—"} fallas por cada 1.000 h de operación.
            </p>

            {confia.porEquipo.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <h3 style={{ fontFamily: display, fontSize: 16, textTransform: "uppercase", margin: "0 0 8px" }}>Equipos reincidentes (Pareto por equipo)</h3>
                <div style={{ overflowX: "auto" }}>
                  <table className="tabla-movil" style={{ borderCollapse: "collapse", width: "100%", fontSize: 13 }}>
                    <thead>
                      <tr style={{ background: T.bg, textAlign: "left", fontFamily: mono, fontSize: 12 }}>
                        <th style={td}>#</th><th style={td}>Equipo</th><th style={td}>Área / Gerencia</th><th style={td}>Fallas</th><th style={td}>Horas fuera</th><th style={td}>MTBF</th><th style={td}>MTTR</th><th style={td}>Disp.</th><th style={td}>% acum.</th>
                      </tr>
                    </thead>
                    <tbody>
                      {confia.porEquipo.slice(0, 10).map((e, i) => {
                        const vital = i < confia.corte;
                        return (
                          <tr key={e.id} style={{ borderBottom: `1px solid ${T.line}`, background: vital ? "rgba(193,39,45,0.04)" : "transparent" }}>
                            <td className="tm-oculto" style={td}>{i + 1}</td>
                            <td className="tm-titulo" style={{ ...td, fontFamily: display, textTransform: "uppercase", fontWeight: 600 }}><span><span className="tm-num">{i + 1}. </span>{nombre(e.id)}{vital && <span style={{ color: T.danger }}> ★</span>}</span></td>
                            <td data-label="Área / gerencia" className="tm-full" style={{ ...td, color: T.inkSoft }}>{areaEq(e.id)}</td>
                            <td data-label="Fallas" style={{ ...td, fontWeight: 700, color: e.n > 2 ? T.danger : e.n > 1 ? T.warn : T.ink }}>{e.n}</td>
                            <td data-label="Horas" style={td}>{fmt(e.horas, 1)} h</td>
                            <td data-label="MTBF" style={td}>{dDias(e.mtbfEq)}</td>
                            <td data-label="MTTR" style={td}>{fmt(e.mttrEq, 1)} h</td>
                            <td data-label="Disp." style={{ ...td, color: colorDisp(e.dispEq), fontWeight: 600 }}>{pct(e.dispEq)}</td>
                            <td data-label="% acum." style={{ ...td, fontFamily: mono, color: vital ? T.danger : T.inkSoft }}>{pct(e.pctAcum)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p style={{ fontSize: 12, color: T.inkSoft, margin: "8px 0 0" }}>★ = equipos vitales: los primeros {confia.corte} concentran el ~80 % de las fallas del período. Son los candidatos a intervención de fondo o reemplazo — priorizarlos da la mayor mejora con el menor esfuerzo.</p>
              </div>
            )}
          </>
        )}
      </section>

      {/* ------- consumo de refrigerante ------- */}
      {consumoGas.length > 0 && (
        <section style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: 16 }}>
          <h2 style={h2Style}>
            Consumo de refrigerante
            <Ayuda texto="Un equipo bien sellado NO debería consumir gas: cada recarga es señal de una fuga. Un equipo con recargas repetidas tiene una fuga crónica — el gasto acumulado en gas suele superar el costo de la reparación de fondo, y esa comparación es el argumento para autorizarla." />
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {consumoGas.map(({ id, kg, recargas }, i) => {
              const e = equipoDe(id);
              const cronica = recargas >= 2;
              return (
                <div key={id} style={{ border: `1.5px solid ${cronica ? T.warn : T.line}`, borderRadius: 8, padding: "10px 14px", background: cronica ? "rgba(217,164,4,0.08)" : "var(--c-inpbg,#FAFBFC)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
                    <span style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                      <strong style={{ fontFamily: display, fontSize: 17, textTransform: "uppercase" }}>{nombre(id)}</strong>
                      {e && <span style={{ fontFamily: mono, fontSize: 12, color: T.inkSoft }}>{e.refrigerante} · {gerenciaDe(e)}</span>}
                      {cronica && (
                        <span style={{ fontFamily: mono, fontSize: 11, fontWeight: 700, padding: "1px 8px", borderRadius: 4, background: T.warn, color: T.ink }}>
                          ⚠ POSIBLE FUGA CRÓNICA
                        </span>
                      )}
                    </span>
                    <span style={{ fontFamily: mono, fontSize: 14, fontWeight: 700, color: "#9A7503" }}>{fmt(kg, 2)} kg · {recargas} recarga{recargas === 1 ? "" : "s"}</span>
                  </div>
                  <div style={{ height: 14, background: T.bg, borderRadius: 4, border: `1px solid ${T.line}` }}>
                    <div style={{ height: "100%", width: `${(kg / maxGas) * 100}%`, background: cronica ? T.warn : T.frio, borderRadius: 4, minWidth: 2 }} />
                  </div>
                  {cronica && (
                    <p style={{ fontSize: 12.5, color: T.inkSoft, margin: "6px 0 0" }}>
                      {recargas} recargas acumuladas: el gas se está escapando en algún punto. Recomendación: prueba de fugas
                      con detector electrónico y reparación de fondo{e && e.refrigerante === "R-22" ? " — con el agravante de que el R-22 está descontinuado y cada kilo es más caro y difícil de conseguir" : ""}.
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {porTipoGas.length > 0 && (
            <div style={{ marginTop: 14, borderTop: `1px solid ${T.line}`, paddingTop: 12 }}>
              <strong style={{ fontFamily: display, fontSize: 15, textTransform: "uppercase", color: T.inkSoft }}>Consumo por tipo de gas</strong>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 8 }}>
                {porTipoGas.map(([tipo, kg]) => (
                  <span key={tipo} style={{ fontFamily: mono, fontSize: 13, padding: "5px 12px", borderRadius: 6, background: T.bg, border: `1.5px solid ${T.line}` }}>
                    <strong>{tipo}</strong>: {fmt(kg, 2)} kg
                  </span>
                ))}
              </div>
              <p style={{ fontSize: 12, color: T.inkSoft, margin: "8px 0 0" }}>
                Este desglose indica qué gases debe mantener en inventario el área y en qué cantidades — insumo directo para la planificación de compras.
              </p>
            </div>
          )}
        </section>
      )}

      {/* ------- costos de mantenimiento (solo admin/jefe, si el área los usa) ------- */}
      {verCostos && (() => {
        const conC = atFiltradas.filter((a) => costos[a.id] && totalCosto(costos[a.id]) > 0);
        const caja = { background: T.bg, border: `1.5px solid ${T.line}`, borderRadius: 6, padding: "8px 12px", minWidth: 0 };
        const eti = { fontFamily: mono, fontSize: 11, color: T.inkSoft, textTransform: "uppercase" };
        const val = { fontFamily: display, fontSize: 22, fontWeight: 700, whiteSpace: "nowrap" };
        const head = (
          <h2 style={h2Style}>
            Costos de mantenimiento
            <Ayuda texto="Costos cargados por administradores y jefes al registrar o editar cada mantenimiento (repuestos, servicio externo y mano de obra), en dólares. Los registros sin costo no se cuentan en los promedios. Solo administradores y jefes ven esta sección." />
          </h2>
        );
        if (!conC.length) return (
          <section style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: 16 }}>
            {head}
            <p style={{ fontSize: 14, color: T.inkSoft, margin: 0 }}>Aún no hay costos cargados {periodo === "todo" ? "" : `en el período (${etiquetaPeriodo})`}. Se anotan en Registrar, en el bloque "Costos", o editando un registro del historial.</p>
          </section>
        );
        const tot = (xs) => xs.reduce((s, a) => s + totalCosto(costos[a.id]), 0);
        const total = tot(conC);
        const cPrev = conC.filter((a) => a.tipo === "preventiva"); const cCorr = conC.filter((a) => a.tipo === "correctiva");
        const tPrev = tot(cPrev); const tCorr = tot(cCorr); const tOtro = total - tPrev - tCorr;
        const pct0 = (x) => (total ? Math.round((x / total) * 100) : 0);
        const conceptos = [["Repuestos y materiales", conC.reduce((s, a) => s + costos[a.id].repuestos, 0)], ["Mano de obra", conC.reduce((s, a) => s + costos[a.id].manoObra, 0)], ["Servicio externo", conC.reduce((s, a) => s + costos[a.id].servicio, 0)]];
        const hh = conC.reduce((s, a) => s + costos[a.id].horasHombre, 0);
        /* por mes */
        const mesMap = {}; conC.forEach((a) => { const m = String(a.fecha).slice(0, 7); const o = mesMap[m] || (mesMap[m] = { p: 0, c: 0, o: 0 }); const t = totalCosto(costos[a.id]); if (a.tipo === "preventiva") o.p += t; else if (a.tipo === "correctiva") o.c += t; else o.o += t; });
        const meses = Object.keys(mesMap).sort().slice(-12);
        const maxM = Math.max(1, ...meses.map((m) => mesMap[m].p + mesMap[m].c + mesMap[m].o));
        const MES3 = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
        /* por equipo, gerencia y causa */
        const agr = (keyFn, xs) => { const o = {}; xs.forEach((a) => { const k = keyFn(a); const r = o[k] || (o[k] = { k, t: 0, n: 0, f: 0 }); r.t += totalCosto(costos[a.id]); r.n++; if (a.tipo === "correctiva") r.f++; }); return Object.values(o).sort((a, b) => b.t - a.t); };
        const porEq = agr((a) => a.equipoId, conC).slice(0, 10);
        const porGer = agr((a) => areaEq(a.equipoId), conC);
        const porCausa = agr((a) => a.causa || "(sin causa)", cCorr).slice(0, 8);
        const top = porEq[0];
        const fila = (izq, sub, monto, base) => (
          <div style={{ padding: "6px 0", borderBottom: `1px solid ${T.line}` }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <strong style={{ fontFamily: mono, fontSize: 13, color: T.ink, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{izq}</strong>
              <span style={{ fontSize: 12, color: T.inkSoft, whiteSpace: "nowrap" }}>{sub}</span>
              <span style={{ marginLeft: "auto", fontFamily: mono, fontSize: 13, color: T.ink, whiteSpace: "nowrap" }}>{fmtUSD(monto)}</span>
            </div>
            <div style={{ height: 6, background: T.line, borderRadius: 3, overflow: "hidden", marginTop: 4 }}><div style={{ height: "100%", width: `${Math.max(2, (monto / base) * 100)}%`, background: T.orange }} /></div>
          </div>
        );
        const W = Math.max(330, meses.length * 52 + 50), Hc = 150, bw = Math.min(40, (W - 40) / Math.max(1, meses.length) - 12);
        return (
          <section style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: 16 }}>
            {head}
            <p style={{ fontSize: 12.5, color: T.inkSoft, margin: "0 0 10px" }}>{conC.length} de {atFiltradas.length} registros del período tienen costo cargado.</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 8 }}>
              <div style={caja}><div style={eti}>Total del período</div><div style={{ ...val, color: T.ink }}>{fmtUSD(total)}</div></div>
              <div style={caja}><div style={eti}>Preventivo / correctivo</div><div style={val}><span style={{ color: T.ok }}>{pct0(tPrev)}%</span> <span style={{ color: T.inkSoft, fontSize: 18 }}>/</span> <span style={{ color: T.danger }}>{pct0(tCorr)}%</span></div></div>
              <div style={caja}><div style={eti}>Costo prom. por falla</div><div style={{ ...val, color: T.danger }}>{cCorr.length ? fmtUSD(tCorr / cCorr.length) : "—"}</div></div>
              <div style={caja}><div style={eti}>Costo prom. preventivo</div><div style={{ ...val, color: T.ok }}>{cPrev.length ? fmtUSD(tPrev / cPrev.length) : "—"}</div></div>
            </div>

            <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 16 }}>
              <div style={{ flex: "2 1 320px", minWidth: 0 }}>
                <div style={eti}>Costo por mes</div>
                <svg viewBox={`0 0 ${W} ${Hc + 34}`} width="100%" role="img" aria-label="Costo mensual preventivo y correctivo" style={{ marginTop: 6, maxWidth: W * 1.3, display: "block" }}>
                  <line x1="30" y1={Hc} x2={W} y2={Hc} stroke={T.line} />
                  {meses.map((m, i) => {
                    const o = mesMap[m]; const x = 40 + i * ((W - 40) / meses.length); const h = (v) => (v / maxM) * (Hc - 18);
                    const hp = h(o.p), hc = h(o.c), ho = h(o.o);
                    return (
                      <g key={m}>
                        <rect x={x} y={Hc - hp} width={bw} height={hp} fill={T.ok} />
                        <rect x={x} y={Hc - hp - hc} width={bw} height={hc} fill={T.danger} />
                        <rect x={x} y={Hc - hp - hc - ho} width={bw} height={ho} fill={T.steel} />
                        <text x={x + bw / 2} y={Hc - hp - hc - ho - 4} textAnchor="middle" fontSize="11" fill={T.inkSoft} fontFamily="Arial">{Math.round(o.p + o.c + o.o)}</text>
                        <text x={x + bw / 2} y={Hc + 14} textAnchor="middle" fontSize="11" fill={T.inkSoft} fontFamily="Arial">{MES3[+m.slice(5, 7) - 1]}{meses.length > 1 && m.slice(0, 4) !== meses[meses.length - 1].slice(0, 4) ? " " + m.slice(2, 4) : ""}</text>
                      </g>
                    );
                  })}
                  <g fontSize="11" fontFamily="Arial" fill={T.inkSoft}>
                    <rect x="40" y={Hc + 24} width="9" height="9" fill={T.ok} /><text x="53" y={Hc + 32}>preventivo</text>
                    <rect x="130" y={Hc + 24} width="9" height="9" fill={T.danger} /><text x="143" y={Hc + 32}>correctivo</text>
                    {tOtro > 0 && <><rect x="220" y={Hc + 24} width="9" height="9" fill={T.steel} /><text x="233" y={Hc + 32}>revisión / ajuste</text></>}
                  </g>
                </svg>
              </div>
              <div style={{ flex: "1 1 220px" }}>
                <div style={eti}>¿En qué se gasta?</div>
                {conceptos.map(([k, v]) => fila(k, `${pct0(v)}%`, v, Math.max(1, total)))}
                {hh > 0 && <p style={{ fontSize: 12, color: T.inkSoft, margin: "6px 0 0" }}>{Math.round(hh * 10) / 10} horas-hombre en total.</p>}
              </div>
            </div>

            <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 16 }}>
              <div style={{ flex: "1 1 300px", minWidth: 0 }}>
                <div style={eti}>Equipos más costosos</div>
                {porEq.map((r) => fila(nombre(r.k), `${r.f} falla${r.f === 1 ? "" : "s"} · ${r.n} reg.`, r.t, porEq[0].t))}
              </div>
              <div style={{ flex: "1 1 300px", minWidth: 0 }}>
                <div style={eti}>Por gerencia</div>
                {porGer.map((r) => fila(r.k, `${pct0(r.t)}% del total`, r.t, porGer[0].t))}
                {porCausa.length > 0 && <div style={{ ...eti, marginTop: 14 }}>Costo de fallas por causa</div>}
                {porCausa.map((r) => fila(r.k, `${r.n} falla${r.n === 1 ? "" : "s"}`, r.t, porCausa[0].t))}
              </div>
            </div>

            <div style={{ marginTop: 14, background: T.warnbg, borderLeft: `4px solid ${T.orange}`, padding: "10px 12px", fontSize: 13, color: T.ink, lineHeight: 1.5 }}>
              {tCorr > tPrev
                ? `Se gasta más en correctivos (${fmtUSD(tCorr)}) que en preventivos (${fmtUSD(tPrev)}). Reforzar el preventivo en los equipos que más fallan suele bajar el costo total.`
                : `El gasto preventivo (${fmtUSD(tPrev)}) supera al correctivo (${fmtUSD(tCorr)}): el mantenimiento está mayormente planificado.`}
              {top && total > 0 && pct0(top.t) >= 20 ? ` ${nombre(top.k)} concentra el ${pct0(top.t)}% del gasto: conviene evaluar su condición.` : ""}
            </div>
          </section>
        );
      })()}

      {/* ------- control de repuestos ------- */}
      {consumoRepuestos.length > 0 && (
        <section style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: 16 }}>
          <h2 style={h2Style}>
            Control de repuestos
            <Ayuda texto="Consumo acumulado de repuestos en los mantenimientos del período (preventivos y correctivos). Incluye todos los registros donde marcaste o añadiste repuestos. Sirve para saber qué piezas se gastan más y planificar las compras y el stock del almacén." />
          </h2>
          <div style={{ overflowX: "auto" }}>
            <table className="tabla-movil" style={{ borderCollapse: "collapse", width: "100%", fontSize: 13 }}>
              <thead>
                <tr style={{ background: T.bg, textAlign: "left", fontFamily: mono, fontSize: 12 }}>
                  <th style={td}>Repuesto</th><th style={td}>Veces usado</th><th style={td}>N° equipos</th><th style={td}>Último uso</th><th style={td}></th>
                </tr>
              </thead>
              <tbody>
                {consumoRepuestos.map((r) => (
                  <tr key={r.repuesto} style={{ borderBottom: `1px solid ${T.line}` }}>
                    <td className="tm-titulo" style={{ ...td, fontWeight: 600 }}><span>{r.repuesto}</span></td>
                    <td data-label="Veces" style={{ ...td, fontFamily: mono, fontWeight: 700 }}>{r.n}</td>
                    <td data-label="Equipos" style={{ ...td, fontFamily: mono }}>{r.equipos}</td>
                    <td data-label="Último uso" style={{ ...td, fontFamily: mono, color: T.inkSoft }}>{r.ultima ? String(r.ultima).slice(0, 10).split("-").reverse().join("/") : "—"}</td>
                    <td className="tm-full" style={{ ...td, width: "38%" }}>
                      <div style={{ height: 12, background: T.bg, borderRadius: 4, border: `1px solid ${T.line}` }}>
                        <div style={{ height: "100%", width: `${maxRep ? (r.n / maxRep) * 100 : 0}%`, background: T.steel, borderRadius: 4, minWidth: 2 }} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ fontSize: 12, color: T.inkSoft, margin: "8px 0 0" }}>Total de repuestos utilizados en el período: <strong>{totalRepuestos}</strong>. Insumo directo para el control de inventario y la planificación de compras del almacén.</p>
        </section>
      )}

      {/* ------- historial ------- */}
      <section>
        <h2 style={h2Style}>Historial de atenciones <span style={{ fontFamily: mono, fontSize: 13, color: T.inkSoft, textTransform: "none", letterSpacing: "normal" }}>({etiquetaPeriodo})</span></h2>
        {(() => {
          const nF = atFiltradas.filter((a) => a.tipo === "correctiva").length;
          const nP = atFiltradas.filter((a) => a.tipo === "preventiva").length;
          const chips = [["todas", `Todas (${atFiltradas.length})`, T.steel], ["correctiva", `Correctivos (${nF})`, T.danger], ["preventiva", `Preventivos (${nP})`, T.ok]];
          return (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
              {chips.map(([k, lbl, col]) => (
                <button key={k} onClick={() => setFiltroHist(k)} style={{ ...(filtroHist === k ? btn(col, true) : btnGhost(T.inkSoft)) }}>{lbl}</button>
              ))}
            </div>
          );
        })()}
        {(() => {
          const histMostrado = atFiltradas.filter((a) => filtroHist === "todas" || a.tipo === filtroHist);
          if (!histMostrado.length) return <p style={{ color: T.inkSoft }}>Sin registros para este filtro en el período seleccionado.</p>;
          return histMostrado.map((a) => (
          <div key={a.id} style={{ display: "flex", background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, marginBottom: 8, overflow: "hidden" }}>
            <Franja color={a.tipo === "correctiva" ? T.danger : T.ok} />
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", flex: 1, minWidth: 0 }}>
            <div style={{ padding: "10px 14px", fontSize: 13, flex: "1 1 320px", minWidth: 0 }}>
              <span style={{ fontFamily: mono, color: T.inkSoft }}>{a.fecha}</span>{" "}
              <strong style={{ fontFamily: display, fontSize: 16, textTransform: "uppercase" }}>{nombre(a.equipoId)}</strong>{" "}
              <span style={{ color: a.tipo === "correctiva" ? T.danger : T.ok, fontWeight: 600 }}>{a.tipo === "correctiva" ? "CORRECTIVO" : "PREVENTIVO"}</span>
              {a.tecnico && <span style={{ fontFamily: mono, color: T.inkSoft }}> · {a.tecnico}</span>}
              {a.tipo === "correctiva" && <span style={{ fontFamily: mono, color: T.inkSoft }}> · {a.causa} · {fmt(+a.horasFuera)} h fuera</span>}
              {+a.kgGas > 0 && <span style={{ fontFamily: mono, color: "#9A7503" }}> · {fmt(+a.kgGas, 2)} {unidadConsumo(area)}</span>}
              {a.tipo === "preventiva" && a.tareas && a.tareas.length > 0 && (
                <div style={{ color: T.inkSoft, marginTop: 3 }}>✓ {a.tareas.length} tarea{a.tareas.length === 1 ? "" : "s"} del checklist: {a.tareas.join(" · ")}</div>
              )}
              {a.nota && <div style={{ color: T.inkSoft }}>{a.nota}</div>}
              {a.repuestos && a.repuestos.length > 0 && <div style={{ color: T.steel }}>Repuestos: {a.repuestos.join(", ")}</div>}
            </div>
            <div className="hist-acc" style={{ display: "flex", gap: 6, alignSelf: "center", padding: "0 10px 0 14px", flexShrink: 0 }}>
              {onEditar && <button title="Editar registro" onClick={() => onEditar(a)} style={{ ...btnGhost(T.steel) }}>Editar</button>}
              {onEliminar && <button title="Eliminar registro" onClick={() => onEliminar(a.id)} style={{ ...btnGhost(T.danger) }}>Eliminar</button>}
            </div>
            </div>
          </div>
          ));
        })()}
      </section>

      {/* ------- exportar (al final) ------- */}
      <section style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: 16, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div>
          <strong style={{ fontFamily: display, fontSize: 17, textTransform: "uppercase" }}>Exportar reporte para el informe</strong>
          <div style={{ fontSize: 13, color: T.inkSoft, marginTop: 2 }}>Genera el reporte completo del área (resumen en palabras simples, KPIs, Pareto, confiabilidad, AMEF/NPR, consumible, jornadas y definiciones) con gráficas y la marca Mantta. El Excel incluye además las hojas de datos crudos con filtros.</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button style={{ ...btn("#0D1015"), opacity: expFmt ? 0.6 : 1 }} disabled={!!expFmt} onClick={exportarReportePDF}>🖨 PDF</button>
          <button style={{ ...btn(T.ok), opacity: expFmt === "excel" ? 0.6 : 1 }} disabled={!!expFmt} onClick={exportarReporteExcel}>{expFmt === "excel" ? "Generando…" : "⬇ Excel"}</button>
        </div>
      </section>
    </div>
  );
}

const td = { padding: "7px 12px", whiteSpace: "nowrap" };

/* ============================================================ GUÍA */
function Ordenes({ equipos, ordenes, onCrear, onActualizar, onEliminar, puede = true }) {
  const [fEstado, setFEstado] = useState("todas");
  const [fTurno, setFTurno] = useState("todos");
  const [abierto, setAbierto] = useState(false);
  const [equipoId, setEquipoId] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [tipo, setTipo] = useState("correctivo");
  const [prioridad, setPrioridad] = useState("media");
  const [turno, setTurno] = useState("");
  const [supervisor, setSupervisor] = useState("");
  const [vence, setVence] = useState("");
  const [rapidoOpen, setRapidoOpen] = useState(false);
  const [rapidoTurno, setRapidoTurno] = useState("");
  const [rapidoTxt, setRapidoTxt] = useState("");

  const eqMap = {}; equipos.forEach((e) => { eqMap[e.id] = e; });
  const estLabel = { abierta: "Abierta", en_progreso: "En progreso", cerrada: "Cerrada" };
  const estColor = { abierta: T.danger, en_progreso: T.warn, cerrada: T.ok };
  const priColor = { alta: T.danger, media: T.warn, baja: T.steel };
  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");
  const fFecha = (s) => (s ? String(s).slice(0, 10).split("-").reverse().join("/") : "");

  const lista = ordenes.filter((o) => (fEstado === "todas" || o.estado === fEstado) && (fTurno === "todos" || o.turno === fTurno));

  const guardar = () => {
    if (!equipoId || !descripcion.trim()) { return; }
    onCrear({ equipoId, descripcion: descripcion.trim(), tipo, prioridad, turno, supervisor: supervisor.trim(), fechaVence: vence || null });
    setEquipoId(""); setDescripcion(""); setTipo("correctivo"); setPrioridad("media"); setTurno(""); setSupervisor(""); setVence(""); setAbierto(false);
  };

  const crearRapido = () => {
    const lineas = rapidoTxt.split("\n").map((l) => l.trim()).filter(Boolean);
    if (!lineas.length) return;
    lineas.forEach((l) => onCrear({ equipoId: "", descripcion: l, tipo: "correctivo", prioridad: "media", turno: rapidoTurno, supervisor: "" }));
    setRapidoTxt(""); setRapidoOpen(false);
  };

  const Chip = ({ activo, onClick, children }) => (
    <button onClick={onClick} style={{ fontFamily: body, fontWeight: 700, fontSize: 13, padding: "6px 12px", borderRadius: 999, border: `1.5px solid ${activo ? T.ink : T.line}`, background: activo ? T.ink : T.panel, color: activo ? T.bg : T.inkSoft, cursor: "pointer" }}>{children}</button>
  );

  const etiqueta = (e) => (e ? (e.nombre + (e.capacidad ? " · " + e.capacidad : "") + (e.gerencia ? " · " + e.gerencia : "")) : "Equipo");

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 10 }}>
        <h2 style={h2Style}>Órdenes de trabajo</h2>
        {puede && (
          <div style={{ marginLeft: "auto", display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button onClick={() => { setRapidoOpen(!rapidoOpen); setAbierto(false); }} style={btnGhost(T.frio)}>⚡ Captura rápida</button>
            <button onClick={() => { setAbierto(!abierto); setRapidoOpen(false); }} style={btn(T.orange)}>{abierto ? "Cerrar" : "+ Nueva orden"}</button>
          </div>
        )}
      </div>
      <p style={{ fontSize: 13, color: T.inkSoft, margin: "0 0 14px", maxWidth: "72ch", lineHeight: 1.5 }}>
        El jefe crea la orden y la asigna a un turno. El supervisor de ese turno y su grupo la ven, la trabajan y la cierran.
      </p>

      {puede && rapidoOpen && (
        <div style={{ background: T.panel, border: `1px solid ${T.line}`, borderLeft: `5px solid ${T.frio}`, borderRadius: 12, padding: 16, marginBottom: 18 }}>
          <strong style={{ fontFamily: display, fontSize: 16, textTransform: "uppercase" }}>⚡ Captura rápida</strong>
          <p style={{ fontSize: 12.5, color: T.inkSoft, margin: "4px 0 10px" }}>Elige el turno y escribe una tarea por línea, como en el chat. Cada línea se crea como una orden abierta.</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
            {[["", "Sin turno"], ["A", "Turno A"], ["B", "Turno B"], ["C", "Turno C"], ["D", "Turno D"]].map(([k, l]) => (
              <Chip key={k || "none"} activo={rapidoTurno === k} onClick={() => setRapidoTurno(k)}>{l}</Chip>
            ))}
          </div>
          <textarea value={rapidoTxt} onChange={(e) => setRapidoTxt(e.target.value)} rows={4} placeholder={"VISCO-0142 no enfría\nRevisar breaker sala de control\nLimpiar filtros de RRHH"} style={{ ...inputStyle, width: "100%", fontFamily: body, resize: "vertical" }} />
          <div style={{ display: "flex", gap: 10, marginTop: 10, flexWrap: "wrap" }}>
            <button onClick={crearRapido} style={btn(T.orange)}>Crear órdenes</button>
            <button onClick={() => setRapidoOpen(false)} style={btnGhost(T.inkSoft)}>Cancelar</button>
          </div>
        </div>
      )}

      {puede && abierto && (
        <div style={{ background: T.panel, border: `1px solid ${T.line}`, borderRadius: 12, padding: 16, marginBottom: 18 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <Field label="Equipo" ancho={220}>
              <select value={equipoId} onChange={(e) => setEquipoId(e.target.value)} style={inputStyle}>
                <option value="">Seleccionar…</option>
                {equipos.map((e) => <option key={e.id} value={e.id}>{etiqueta(e)}</option>)}
              </select>
            </Field>
            <Field label="Vence" ancho={150}><input type="date" value={vence} onChange={(e) => setVence(e.target.value)} style={inputStyle} /></Field>
          </div>
          <div style={{ marginTop: 12 }}>
            <Field label="Descripción del trabajo"><input value={descripcion} onChange={(e) => setDescripcion(e.target.value)} placeholder="Qué se debe hacer" style={inputStyle} /></Field>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 12 }}>
            <Field label="Tipo" ancho={140}><select value={tipo} onChange={(e) => setTipo(e.target.value)} style={inputStyle}><option value="correctivo">Correctivo</option><option value="preventivo">Preventivo</option></select></Field>
            <Field label="Prioridad" ancho={130}><select value={prioridad} onChange={(e) => setPrioridad(e.target.value)} style={inputStyle}><option value="alta">Alta</option><option value="media">Media</option><option value="baja">Baja</option></select></Field>
            <Field label="Turno" ancho={140}><select value={turno} onChange={(e) => setTurno(e.target.value)} style={inputStyle}><option value="">Por asignar</option><option value="A">Turno A</option><option value="B">Turno B</option><option value="C">Turno C</option><option value="D">Turno D</option></select></Field>
            <Field label="Supervisor" ancho={160}><input value={supervisor} onChange={(e) => setSupervisor(e.target.value)} placeholder="Nombre" style={inputStyle} /></Field>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
            <button onClick={guardar} style={btn(T.ok)}>Guardar orden</button>
            <button onClick={() => setAbierto(false)} style={btnGhost(T.inkSoft)}>Cancelar</button>
          </div>
        </div>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
        {[["todas", "Todas"], ["abierta", "Abiertas"], ["en_progreso", "En progreso"], ["cerrada", "Cerradas"]].map(([k, l]) => (
          <Chip key={k} activo={fEstado === k} onClick={() => setFEstado(k)}>{l}</Chip>
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
        {[["todos", "Todos los turnos"], ["A", "Turno A"], ["B", "Turno B"], ["C", "Turno C"], ["D", "Turno D"]].map(([k, l]) => (
          <Chip key={k} activo={fTurno === k} onClick={() => setFTurno(k)}>{l}</Chip>
        ))}
      </div>

      {lista.length === 0 && <p style={{ color: T.inkSoft, fontSize: 14 }}>No hay órdenes para este filtro.</p>}

      {lista.map((o) => {
        const eq = eqMap[o.equipoId];
        return (
          <div key={o.id} style={{ background: T.panel, border: `1px solid ${T.line}`, borderLeft: `5px solid ${priColor[o.prioridad] || T.steel}`, borderRadius: 12, padding: "14px 16px", marginBottom: 12 }}>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span style={{ fontFamily: body, fontWeight: 700, fontSize: 15, marginRight: "auto" }}>{eq ? etiqueta(eq) : (o.descripcion || "Orden")}</span>
              <span style={{ fontFamily: body, fontWeight: 700, fontSize: 11.5, padding: "2px 9px", borderRadius: 5, color: priColor[o.prioridad], border: `1px solid ${priColor[o.prioridad]}` }}>{cap(o.prioridad)}</span>
              <span style={{ fontFamily: body, fontWeight: 700, fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.03em", padding: "2px 10px", borderRadius: 999, color: estColor[o.estado], border: `1px solid ${estColor[o.estado]}` }}>{estLabel[o.estado]}</span>
            </div>
            {eq && <p style={{ fontSize: 13.5, color: T.ink, margin: "2px 0 7px" }}>{o.descripcion}</p>}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 16px", fontSize: 12.5, color: T.inkSoft, marginBottom: 10 }}>
              <span>Tipo: <b style={{ color: T.ink }}>{o.tipo === "preventivo" ? "Preventivo" : "Correctivo"}</b></span>
              <span>Turno: <b style={{ color: T.ink }}>{o.turno || "Por asignar"}</b>{o.supervisor ? <span> · Sup. <b style={{ color: T.ink }}>{o.supervisor}</b></span> : null}</span>
              {o.fechaCreada ? <span>Creada: <b style={{ color: T.ink }}>{fFecha(o.fechaCreada)}</b></span> : null}
              {o.fechaVence ? <span>Vence: <b style={{ color: T.ink }}>{fFecha(o.fechaVence)}</b></span> : null}
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {o.estado === "abierta" && <button onClick={() => onActualizar(o.id, { estado: "en_progreso" })} style={btn(T.warn, true)}>Iniciar</button>}
              {o.estado === "en_progreso" && <button onClick={() => onActualizar(o.id, { estado: "cerrada" })} style={btn(T.ok, true)}>Cerrar</button>}
              {o.estado === "cerrada" && <button onClick={() => onActualizar(o.id, { estado: "abierta" })} style={btnGhost(T.inkSoft)}>Reabrir</button>}
              {puede && <button onClick={() => onEliminar(o.id)} style={btnGhost(T.danger)}>Eliminar</button>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---- calendario de preventivos (generalizado por área) ---- */
const calPF = (s) => { const [y, m, d] = String(s).slice(0, 10).split("-").map(Number); return new Date(Date.UTC(y, m - 1, d)); };
const calISO = (d) => d.toISOString().slice(0, 10);
const calMas = (s, n) => calISO(new Date(calPF(s).getTime() + n * 86400000));
const calHoy = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const calLunes = (s) => { const d = calPF(s); const w = (d.getUTCDay() + 6) % 7; return calMas(s, -w); };
const CAL_MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const CAL_DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const calTxt = (s) => { const d = calPF(s); return `${CAL_DIAS[(d.getUTCDay() + 6) % 7]} ${d.getUTCDate()} de ${CAL_MESES[d.getUTCMonth()]}`; };
const calMix = (c, p) => `color-mix(in srgb, ${c} ${p}%, transparent)`;

function Calendario({ equipos, atenciones, ordenes, jornadas, area, onRegistrar, onIrOrdenes, onVerEquipo, puedeLimite = true, onLimite }) {
  const H = calHoy();
  const termino = ((area && area.termino) || "equipo").toLowerCase();
  const [vista, setVista] = useState(() => (typeof window !== "undefined" && window.innerWidth <= 640 ? "semana" : "mes"));
  const [sel, setSel] = useState(H);
  const [ger, setGer] = useState("");
  const claveLim = `mantta-limite-dia-${(area && area.id) || "general"}`;
  const leerLim = () => { try { const v = parseInt(localStorage.getItem(claveLim), 10); return v > 0 ? v : 5; } catch (e) { return 5; } };
  const enBD = !!(area && area._colsCostos); /* límite compartido por todos (guardado en el área) */
  const limInicial = () => (enBD ? (area.limiteDia > 0 ? area.limiteDia : 5) : leerLim());
  const [limite, setLimite] = useState(limInicial);
  useEffect(() => { setLimite(limInicial()); }, [claveLim, enBD, area && area.limiteDia]);
  const tLim = useRef(null);
  const editaLim = !enBD || puedeLimite;
  const cambiarLim = (v) => {
    if (!editaLim) return;
    const n = Math.max(1, Math.min(99, parseInt(v, 10) || 1)); setLimite(n);
    if (enBD) { clearTimeout(tLim.current); tLim.current = setTimeout(() => onLimite && onLimite(n), 900); }
    else { try { localStorage.setItem(claveLim, String(n)); } catch (e) {} }
  };

  const gerencias = useMemo(() => [...new Set(equipos.map(gerenciaDe))].sort((a, b) => a.localeCompare(b)), [equipos]);
  const eqMap = useMemo(() => Object.fromEntries(equipos.map((e) => [e.id, e])), [equipos]);
  const okGer = (g) => !ger || g === ger;

  /* rango visible */
  const primero = sel.slice(0, 8) + "01";
  const ultimoMes = calISO(new Date(Date.UTC(calPF(primero).getUTCFullYear(), calPF(primero).getUTCMonth() + 1, 0)));
  const desde = vista === "mes" ? calLunes(primero) : calLunes(sel);
  const hasta = vista === "mes" ? calMas(calLunes(ultimoMes), 6) : calMas(desde, 6);
  const fin30 = calMas(H, 30);
  const tope = hasta > fin30 ? hasta : fin30;

  const { ev, vencidos } = useMemo(() => {
    const ev = {}; const vencidos = [];
    const add = (f, x) => { (ev[f] = ev[f] || []).push(x); };
    equipos.forEach((e) => {
      if (!okGer(gerenciaDe(e)) || !(e.intervaloDias > 0) || !e.ultimoPrev) return;
      let f = calMas(e.ultimoPrev, e.intervaloDias);
      if (f < H) { vencidos.push({ k: "prev", e, f, atraso: diasEntre(f, H) }); return; }
      let n = 0;
      while (f <= tope && n < 400) { add(f, { k: "prev", e, proy: n > 0 }); f = calMas(f, e.intervaloDias); n++; }
    });
    atenciones.forEach((a) => {
      const e = eqMap[a.equipoId];
      if (a.tipo !== "preventiva" || !e || !okGer(gerenciaDe(e))) return;
      const f = String(a.fecha).slice(0, 10);
      if (f >= desde && f <= hasta) add(f, { k: "hecho", e });
    });
    ordenes.forEach((o) => {
      if (o.estado === "cerrada" || !o.fechaVence) return;
      const e = eqMap[o.equipoId];
      if (ger && (!e || gerenciaDe(e) !== ger)) return;
      const f = String(o.fechaVence).slice(0, 10);
      if (f < H) vencidos.push({ k: "orden", o, e, f, atraso: diasEntre(f, H) });
      else add(f, { k: "orden", o, e });
    });
    jornadas.forEach((j) => {
      if (!j.fechaInicio || !okGer(j.gerencia || "")) return;
      let f = String(j.fechaInicio).slice(0, 10); const ff = String(j.fechaFin || j.fechaInicio).slice(0, 10); let n = 0;
      while (f <= ff && n < 62) { if (f >= desde && f <= hasta) add(f, { k: "jornada", j }); f = calMas(f, 1); n++; }
    });
    vencidos.sort((a, b) => b.atraso - a.atraso);
    return { ev, vencidos };
  }, [equipos, atenciones, ordenes, jornadas, ger, desde, hasta, tope, H]);

  const carga = (f) => (ev[f] || []).filter((x) => x.k === "prev" || x.k === "orden").length;
  const sumar = (a, b) => { let n = 0; for (let f = a; f <= b; f = calMas(f, 1)) n += carga(f); return n; };
  const prox7 = sumar(H, calMas(H, 6));
  const prox30 = sumar(H, fin30);
  const diasSobre = (() => { let n = 0; for (let f = H; f <= fin30; f = calMas(f, 1)) if (carga(f) > limite) n++; return n; })();

  const mover = (d) => {
    if (vista === "semana") return setSel(calMas(sel, 7 * d));
    const p = calPF(primero); setSel(calISO(new Date(Date.UTC(p.getUTCFullYear(), p.getUTCMonth() + d, 1))));
  };
  const titulo = vista === "mes"
    ? `${CAL_MESES[calPF(primero).getUTCMonth()]} ${calPF(primero).getUTCFullYear()}`
    : `${calPF(desde).getUTCDate()} ${CAL_MESES[calPF(desde).getUTCMonth()].slice(0, 3)} al ${calPF(hasta).getUTCDate()} ${CAL_MESES[calPF(hasta).getUTCMonth()].slice(0, 3)}`;

  const chip = (txt, color) => <span style={{ display: "inline-block", fontFamily: mono, fontSize: 11, padding: "1px 5px", borderRadius: 3, background: calMix(color, 22), color, marginTop: 3, marginRight: 3, whiteSpace: "nowrap" }}>{txt}</span>;
  const tarjeta = { background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: 16 };
  const crit = (e) => e && <span style={{ fontFamily: mono, fontSize: 10, color: T.orange, border: `1px solid ${calMix(T.orange, 50)}`, padding: "0 4px", borderRadius: 3 }}>CRIT. {e.criticidad}</span>;

  const Fila = ({ x, f }) => {
    const base = { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", padding: "8px 10px", background: T.bg, borderRadius: 0, marginTop: 6 };
    if (x.k === "prev") {
      const pasado = (f || H) < H;
      return (
        <div style={{ ...base, borderLeft: `3px solid ${x.e.criticidad === "A" ? T.danger : T.ok}` }}>
          <strong style={{ fontFamily: mono, fontSize: 14, color: T.ink }}>{x.e.nombre}</strong>{crit(x.e)}
          <span style={{ fontSize: 12, color: T.inkSoft, flex: "1 1 140px" }}>{[x.e.tipo, gerenciaDe(x.e), x.atraso ? `vencido hace ${x.atraso} d` : x.proy ? "proyectado" : ""].filter(Boolean).join(" · ")}</span>
          <span style={{ display: "flex", gap: 6 }}>
            <button style={btnGhost(T.inkSoft)} onClick={() => onVerEquipo(x.e.nombre)}>Ficha</button>
            {!pasado && <button style={btnGhost(T.ok)} onClick={() => onRegistrar(x.e.id, "preventiva")}>+ Preventivo</button>}
          </span>
        </div>
      );
    }
    if (x.k === "hecho") return (
      <div style={{ ...base, borderLeft: `3px solid ${T.ok}` }}>
        <strong style={{ fontFamily: mono, fontSize: 14, color: T.ink }}>{x.e.nombre}</strong>
        <span style={{ fontSize: 12, color: T.ok, flex: 1 }}>Preventivo realizado · {gerenciaDe(x.e)}</span>
      </div>
    );
    if (x.k === "orden") return (
      <div style={{ ...base, borderLeft: `3px solid ${T.steel}` }}>
        <span style={{ fontFamily: mono, fontSize: 11, color: T.steel, border: `1px solid ${T.steel}`, padding: "0 4px", borderRadius: 3 }}>ORDEN</span>
        <strong style={{ fontFamily: mono, fontSize: 14, color: T.ink }}>{x.e ? x.e.nombre : "Sin " + termino}</strong>
        <span style={{ fontSize: 12, color: T.inkSoft, flex: "1 1 140px" }}>{[x.o.descripcion, `prioridad ${x.o.prioridad}`, x.atraso ? `vencida hace ${x.atraso} d` : ""].filter(Boolean).join(" · ")}</span>
        <button style={btnGhost(T.steel)} onClick={onIrOrdenes}>Ver órdenes</button>
      </div>
    );
    return (
      <div style={{ ...base, borderLeft: `3px solid ${T.frio}` }}>
        <span style={{ fontFamily: mono, fontSize: 11, color: T.frio, border: `1px solid ${T.frio}`, padding: "0 4px", borderRadius: 3 }}>JORNADA</span>
        <span style={{ fontSize: 13, color: T.ink, flex: 1 }}>{[x.j.gerencia, x.j.equiposAtendidos ? `${x.j.equiposAtendidos} ${termino}s atendidos` : "", x.j.tecnico].filter(Boolean).join(" · ")}</span>
      </div>
    );
  };
  const ordenar = (xs) => { const o = { orden: 0, prev: 1, jornada: 2, hecho: 3 }; return [...xs].sort((a, b) => o[a.k] - o[b.k] || ((a.e && a.e.criticidad) || "Z").localeCompare((b.e && b.e.criticidad) || "Z")); };

  const Celda = ({ f }) => {
    const xs = ev[f] || []; const d = calPF(f).getUTCDate();
    const fuera = vista === "mes" && f.slice(0, 7) !== primero.slice(0, 7);
    const prev = xs.filter((x) => x.k === "prev"); const hechos = xs.filter((x) => x.k === "hecho").length;
    const ords = xs.filter((x) => x.k === "orden").length; const jor = xs.some((x) => x.k === "jornada");
    const c = carga(f); const sobre = f >= H && c > limite; const hayA = prev.some((x) => x.e.criticidad === "A");
    const esSel = f === sel;
    return (
      <button onClick={() => setSel(f)} aria-label={`${calTxt(f)}: ${c} pendientes`} aria-pressed={esSel}
        style={{ minHeight: 62, padding: "4px 5px", textAlign: "left", verticalAlign: "top", cursor: "pointer", fontFamily: body, background: esSel ? calMix(T.orange, 14) : T.bg, border: `1.5px solid ${sobre ? T.danger : esSel ? T.orange : T.line}`, borderRadius: 6, opacity: fuera ? 0.45 : 1, outline: f === H ? `2px solid ${T.ok}` : "none", outlineOffset: -4, minWidth: 0, overflow: "hidden" }}>
        <div style={{ fontFamily: mono, fontSize: 12, color: f < H ? T.inkSoft : T.ink, fontWeight: f === H ? 700 : 400 }}>{d}</div>
        {prev.length > 0 && chip(`${prev.length}`, hayA ? T.danger : T.warn)}
        {ords > 0 && chip(`OT ${ords}`, T.steel)}
        {hechos > 0 && chip(`✓${hechos}`, T.ok)}
        {jor && chip("J", T.frio)}
      </button>
    );
  };

  const dias = []; for (let f = desde; f <= hasta; f = calMas(f, 1)) dias.push(f);
  const selXs = ordenar(ev[sel] || []);
  const cSel = carga(sel);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <section style={tarjeta}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <h2 style={{ ...h2Style, margin: 0 }}>
            Calendario de preventivos
            <Ayuda texto={`Fechas calculadas con el último preventivo y la frecuencia de cada ${termino}. Al registrar un preventivo total, el ${termino} pasa solo a su siguiente fecha. También muestra las órdenes de trabajo abiertas por su fecha límite y las jornadas registradas. El límite por día marca en rojo los días con más pendientes de los que tu equipo puede atender.`} />
          </h2>
          <span style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
            {[["mes", "Mes"], ["semana", "Semana"]].map(([k, l]) => <button key={k} aria-pressed={vista === k} style={vista === k ? btn(T.orange, true) : btnGhost(T.inkSoft)} onClick={() => setVista(k)}>{l}</button>)}
          </span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 8, marginTop: 14 }}>
          <button onClick={() => setSel(H)} style={{ textAlign: "left", cursor: "pointer", background: vencidos.length ? calMix(T.danger, 14) : T.bg, border: `1.5px solid ${vencidos.length ? T.danger : T.line}`, borderRadius: 6, padding: "8px 10px", fontFamily: body }}>
            <div style={{ fontFamily: mono, fontSize: 11, color: T.inkSoft }}>VENCIDOS</div>
            <div style={{ fontFamily: display, fontSize: 26, fontWeight: 700, color: vencidos.length ? T.danger : T.ok }}>{vencidos.length}</div>
          </button>
          <div style={{ background: T.bg, border: `1.5px solid ${T.line}`, borderRadius: 6, padding: "8px 10px" }}>
            <div style={{ fontFamily: mono, fontSize: 11, color: T.inkSoft }}>PRÓXIMOS 7 DÍAS</div>
            <div style={{ fontFamily: display, fontSize: 26, fontWeight: 700, color: T.orange }}>{prox7}</div>
          </div>
          <div style={{ background: T.bg, border: `1.5px solid ${T.line}`, borderRadius: 6, padding: "8px 10px" }}>
            <div style={{ fontFamily: mono, fontSize: 11, color: T.inkSoft }}>PRÓXIMOS 30 DÍAS</div>
            <div style={{ fontFamily: display, fontSize: 26, fontWeight: 700, color: T.ink }}>{prox30}</div>
          </div>
          <div style={{ background: T.bg, border: `1.5px solid ${diasSobre ? T.danger : T.line}`, borderRadius: 6, padding: "8px 10px" }}>
            <div style={{ fontFamily: mono, fontSize: 11, color: T.inkSoft }}>DÍAS CON SOBRECARGA</div>
            <div style={{ fontFamily: display, fontSize: 26, fontWeight: 700, color: diasSobre ? T.danger : T.ok }}>{diasSobre}<span style={{ fontSize: 13, color: T.inkSoft, fontFamily: mono, fontWeight: 400 }}> en 30 d</span></div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12, alignItems: "flex-end" }}>
          <label style={{ display: "flex", flexDirection: "column", gap: 4, flex: "1 1 180px", fontFamily: mono, fontSize: 11, color: T.inkSoft }}>
            GERENCIA
            <select style={inputStyle} value={ger} onChange={(e) => setGer(e.target.value)}>
              <option value="">Todas</option>
              {gerencias.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </label>
          <label style={{ display: "flex", flexDirection: "column", gap: 4, width: 150, fontFamily: mono, fontSize: 11, color: T.inkSoft }}>
            LÍMITE POR DÍA
            <input type="number" min="1" max="99" style={{ ...inputStyle, opacity: editaLim ? 1 : 0.7 }} value={limite} readOnly={!editaLim} title={editaLim ? "" : "Solo administrador o jefe pueden cambiarlo"} onChange={(e) => cambiarLim(e.target.value)} />
          </label>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, margin: "16px 0 10px" }}>
          <button style={btnGhost(T.inkSoft)} aria-label="Anterior" onClick={() => mover(-1)}>‹</button>
          <strong style={{ fontFamily: display, fontSize: 20, textTransform: "uppercase", minWidth: 170, textAlign: "center", color: T.ink }}>{titulo}</strong>
          <button style={btnGhost(T.inkSoft)} aria-label="Siguiente" onClick={() => mover(1)}>›</button>
          {sel !== H && <button style={btnGhost(T.ok)} onClick={() => setSel(H)}>Hoy</button>}
        </div>

        {vista === "mes" ? (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 4, marginBottom: 4 }}>
              {CAL_DIAS.map((d) => <div key={d} style={{ fontFamily: mono, fontSize: 11, color: T.inkSoft, textAlign: "center" }}>{d}</div>)}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 4 }}>
              {dias.map((f) => <Celda key={f} f={f} />)}
            </div>
          </>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {dias.map((f) => {
              const xs = ordenar(ev[f] || []); const c = carga(f); const sobre = f >= H && c > limite;
              return (
                <div key={f} style={{ border: `1.5px solid ${sobre ? T.danger : f === H ? T.ok : T.line}`, borderRadius: 6, padding: "8px 10px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <strong style={{ fontFamily: display, fontSize: 17, textTransform: "uppercase", color: f === H ? T.ok : T.ink }}>{f === H ? "Hoy · " : ""}{calTxt(f)}</strong>
                    <span style={{ marginLeft: "auto", fontFamily: mono, fontSize: 12, color: sobre ? T.danger : T.inkSoft }}>{c} pendiente{c === 1 ? "" : "s"}{sobre ? ` · supera el límite (${limite})` : ""}</span>
                  </div>
                  {xs.length ? xs.map((x, i) => <Fila key={i} x={x} f={f} />) : <div style={{ fontSize: 13, color: T.inkSoft, marginTop: 4 }}>Sin actividades.</div>}
                </div>
              );
            })}
          </div>
        )}
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 10, fontSize: 12, color: T.inkSoft }}>
          <span>{chip("n", T.danger)} preventivos con críticos A</span>
          <span>{chip("n", T.warn)} preventivos B o C</span>
          <span>{chip("OT", T.steel)} órdenes</span>
          <span>{chip("✓", T.ok)} realizados</span>
          <span>{chip("J", T.frio)} jornada</span>
          <span style={{ border: `1.5px solid ${T.danger}`, borderRadius: 4, padding: "0 5px" }}>supera el límite</span>
        </div>
      </section>

      {vista === "mes" && (
        <section style={tarjeta}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <strong style={{ fontFamily: display, fontSize: 20, textTransform: "uppercase", color: T.ink }}>{sel === H ? "Hoy · " : ""}{calTxt(sel)}</strong>
            <span style={{ marginLeft: "auto", fontFamily: mono, fontSize: 12, color: sel >= H && cSel > limite ? T.danger : T.inkSoft }}>{cSel} pendiente{cSel === 1 ? "" : "s"}{sel >= H && cSel > limite ? ` · supera el límite (${limite}), conviene mover algunos` : ""}</span>
          </div>
          {selXs.length ? selXs.map((x, i) => <Fila key={i} x={x} f={sel} />) : <p style={{ fontSize: 14, color: T.inkSoft, margin: "8px 0 0" }}>Nada programado este día.</p>}
        </section>
      )}

      {sel === H && vencidos.length > 0 && (
        <section style={{ ...tarjeta, borderColor: T.danger }}>
          <strong style={{ fontFamily: display, fontSize: 20, textTransform: "uppercase", color: T.danger }}>Vencidos ({vencidos.length})</strong>
          <p style={{ fontSize: 13, color: T.inkSoft, margin: "4px 0 0" }}>Ya pasó su fecha. Atiéndelos primero o reprográmalos registrando el preventivo.</p>
          {vencidos.map((x, i) => <Fila key={i} x={x} f={H} />)}
        </section>
      )}
    </div>
  );
}

function Guia({ onVaciar, onReal }) {
  const S = ({ titulo, ayuda, children }) => (
    <section style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: 16 }}>
      <h2 style={h2Style}>{titulo}{ayuda && <Ayuda texto={ayuda} />}</h2>
      <div style={{ fontSize: 14, lineHeight: 1.65 }}>{children}</div>
    </section>
  );

  const Chip = ({ color, texto, oscuro }) => (
    <span style={{ display: "inline-block", fontFamily: mono, fontSize: 12, fontWeight: 700, padding: "2px 10px", borderRadius: 10, background: color, color: oscuro ? "#141414" : "#fff", marginRight: 6, verticalAlign: "middle" }}>{texto}</span>
  );

  const Paso = ({ n, titulo, texto }) => (
    <div style={{ display: "flex", gap: 12, marginBottom: 12, alignItems: "flex-start" }}>
      <div style={{ width: 30, height: 30, borderRadius: 15, background: T.orange, color: "#141414", fontFamily: display, fontWeight: 700, fontSize: 17, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{n}</div>
      <div>
        <strong style={{ fontFamily: display, fontSize: 16.5, textTransform: "uppercase" }}>{titulo}</strong>
        <div style={{ fontSize: 13.5, color: T.inkSoft }}>{texto}</div>
      </div>
    </div>
  );

  const Tarjeta = ({ color, titulo, children }) => (
    <div style={{ display: "flex", border: `1.5px solid ${T.line}`, borderRadius: 8, overflow: "hidden", marginBottom: 10, background: "var(--c-inpbg,#FAFBFC)" }}>
      <Franja color={color} />
      <div style={{ padding: "10px 14px" }}>
        <strong style={{ fontFamily: display, fontSize: 16, textTransform: "uppercase", color }}>{titulo}</strong>
        <div style={{ fontSize: 13.5, color: T.ink, marginTop: 2 }}>{children}</div>
      </div>
    </div>
  );

  const Def = ({ termino, children }) => (
    <div style={{ padding: "8px 0", borderBottom: `1px solid ${T.line}` }}>
      <strong style={{ fontFamily: display, fontSize: 15.5, textTransform: "uppercase", letterSpacing: "0.03em" }}>{termino}</strong>
      <div style={{ fontSize: 13.5, color: T.inkSoft }}>{children}</div>
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 800 }}>

      <S titulo="¿Qué es Mantta?">
        <p style={{ margin: "6px 0" }}>
          <strong>Mantta</strong> es el sistema de gestión del <strong>mantenimiento preventivo</strong> de los equipos:
          el inventario completo con su ficha técnica, el calendario de preventivos con
          alertas automáticas, el registro de cada falla atendida y los indicadores que muestran cómo se está
          desempeñando el parque de equipos. Se apoya en la metodología <strong>TPM</strong> (Mantenimiento Productivo
          Total), que busca cero fallas y cero pérdidas, y su nombre viene de <em>"mantto"</em>, como se abrevia
          mantenimiento en planta.
        </p>
        <p style={{ margin: "6px 0" }}>
          Su objetivo es apoyar el paso del mantenimiento <strong style={{ color: T.danger }}>correctivo</strong> (reparar
          cuando el equipo ya falló) al <strong style={{ color: T.ok }}>preventivo</strong> (intervenir antes de la falla).
          La diferencia es dinero y servicio: un equipo crítico que se detiene frena la producción o el servicio, y una reparación de emergencia siempre cuesta más que un mantenimiento
          programado. Además, un equipo con mantenimiento al día consume menos energía y dura más años.
        </p>
      </S>

      <S titulo="Cómo empezar (una sola vez)">
        <Paso n="1" titulo="Levanta el inventario" texto="En EQUIPOS registra cada equipo con su área/gerencia, ubicación exacta, criticidad y frecuencia de preventivo en días. Si no se conoce la fecha del último preventivo, usa una estimada: el sistema empieza a contar desde ahí." />
        <Paso n="2" titulo="Define los rangos de medición" texto="En los equipos donde una variable es crítica (temperatura, presión, vibración, nivel), define el rango objetivo en la ficha: así el sistema avisa cuando una lectura sale de rango." />
        <Paso n="3" titulo="Registra el trabajo diario" texto="Desde ese momento, cada falla atendida, cada preventivo ejecutado y cada lectura se anota en REGISTRAR. Con eso, el sistema hace el resto solo." />
      </S>

      <S titulo="Los tres tipos de registro">
        <Tarjeta color={T.danger} titulo="Correctivo">
          El equipo falló y se atendió. Se registra la <strong>causa raíz</strong>, las <strong>horas fuera de
          servicio</strong>, el técnico y el consumible usado (si el área lo maneja). Alimenta la disponibilidad, el Pareto de causas
          y el control de consumo.
        </Tarjeta>
        <Tarjeta color={T.ok} titulo="Preventivo (programado)">
          Mantenimiento planificado ejecutado. El sistema muestra el <strong>checklist de tareas según el tipo de
          equipo</strong> (una bomba no se atiende igual que un compresor): se marcan las tareas realizadas y quedan
          guardadas como evidencia. Al guardar, el semáforo del equipo vuelve a cero.
        </Tarjeta>
        <Tarjeta color={T.frio} titulo="Lectura de medición">
          Toma rápida del valor actual del equipo en las rondas por las áreas. Si sale del rango objetivo, el tablero
          lo alerta de inmediato: <strong>la desviación de la variable medida es el primer síntoma de una falla en
          desarrollo</strong> — detectarla a tiempo es la esencia de lo preventivo.
        </Tarjeta>
      </S>

      <S titulo="Trabajar desde la ficha del equipo">
        <p style={{ margin: "6px 0" }}>
          En <strong>EQUIPOS</strong>, al abrir un equipo tienes todo a la mano sin ir a buscarlo en listas:
        </p>
        <Tarjeta color={T.steel} titulo="Editar">
          Abre la ficha técnica completa del equipo para corregir cualquier dato (área, ubicación, criticidad,
          frecuencia, rangos de medición, serial…) y guardar. Útil cuando cambia un dato o se corrige un error de carga.
        </Tarjeta>
        <Tarjeta color={T.danger} titulo="+ Falla  ·  + Preventivo">
          Atajos que te llevan a REGISTRAR con ese equipo <strong>ya seleccionado</strong> y, en preventivo, con su
          checklist listo. Así registras el trabajo desde el propio equipo, sin buscarlo.
        </Tarjeta>
        <Tarjeta color={T.inkSoft} titulo="Historial">
          Muestra todas las atenciones del equipo (fallas y preventivos) con su fecha y detalle. Es la memoria del
          equipo: permite ver si es reincidente.
        </Tarjeta>
        <p style={{ margin: "10px 0 4px", fontWeight: 600 }}>Eliminar no es lo mismo que resolver</p>
        <p style={{ margin: "4px 0" }}>
          <strong>Eliminar (×)</strong> borra un registro que <em>no debió existir</em> (una prueba, un error de
          tipeo): desaparece del historial y del análisis. <strong>Resolver</strong> es para lo que <em>sí pasó</em>
          y ya se atendió: la falla se queda en el historial como parte de las estadísticas, porque ocurrió de verdad
          y sirve para decidir. Regla simple: se borra un error, no se borra la historia.
        </p>
      </S>

      <S titulo="Pendientes por equipo (bitácora)">
        <p style={{ margin: "6px 0" }}>
          Cada equipo tiene una <strong>bitácora de pendientes</strong>. Cuando el técnico revisa un equipo y detecta
          algo por hacer (limpiar un filtro, pedir un repuesto, revisar una fuga) lo anota ahí, con la fecha y
          quién lo detectó. Queda marcado como <Chip color={T.warn} texto="PENDIENTE" oscuro /> hasta que alguien lo
          resuelve. También puedes anotar un pendiente al registrar un preventivo o una falla.
        </p>
        <p style={{ margin: "6px 0" }}>
          El <strong>tablero avisa</strong> cuántos pendientes hay por área y por equipo, para que nada se olvide.
          Los pendientes son tareas, no fallas: no entran en el Pareto ni en la disponibilidad. Cuando se hace la
          tarea, se marca como resuelta y se apaga.
        </p>
      </S>

      <S titulo="Equipos instalados">
        <p style={{ margin: "6px 0" }}>
          Es el registro de los equipos que la sección ha <strong>instalado</strong> (montado), con su código
          <strong> VISCO</strong>, marca, capacidad, fecha y lugar de instalación. Es un inventario <em>aparte</em>
          del plan de mantenimiento preventivo: sirve para llevar la trazabilidad de qué se instaló y cuándo.
        </p>
        <p style={{ margin: "6px 0" }}>
          Cuando un equipo instalado deba entrar al plan de preventivos, usa el botón
          <strong> «Al plan de mantenimiento»</strong> de su tarjeta: el sistema le crea su ficha en EQUIPOS y a
          partir de ahí entra en el semáforo y los indicadores como cualquier otro.
        </p>
      </S>

      <S titulo="El semáforo de preventivos">
        <p style={{ margin: "6px 0" }}>
          Cada equipo tiene una <strong>frecuencia de preventivo en días calendario</strong> (ej.: cada 90 días).
          El sistema cuenta automáticamente los días desde el último preventivo y avisa:
        </p>
        <p style={{ margin: "10px 0 4px" }}>
          <Chip color={T.ok} texto="VERDE" /> Menos del 75 % del plazo consumido. Todo en orden.
        </p>
        <p style={{ margin: "4px 0" }}>
          <Chip color={T.warn} texto="PRÓXIMO" oscuro /> Entre 75 % y 90 %. Planificar: materiales, personal y fecha.
        </p>
        <p style={{ margin: "4px 0 10px" }}>
          <Chip color={T.danger} texto="URGENTE" /> 90 % o más. Ejecutar cuanto antes: cada día extra aumenta el riesgo
          de falla en pleno servicio.
        </p>
        <p style={{ margin: "6px 0" }}>
          Las alertas priorizan automáticamente a los equipos de <strong>criticidad A</strong> — los que afectan
          operaciones o áreas sensibles (salas eléctricas, servidores, comedores). B afecta el confort de áreas de
          trabajo, y C tiene respaldo o impacto menor.
        </p>
      </S>

      <S titulo="El tablero por áreas">
        <p style={{ margin: "6px 0" }}>
          Los equipos se agrupan por <strong>área o gerencia</strong>. Cada área es una franja desplegable: cerrada
          muestra su resumen (cuántos equipos y cuántas alertas de cada tipo), y al tocarla se abren sus equipos con
          todos los indicadores. El <strong>buscador</strong> ubica al instante un área o un equipo específico por su
          código. Así, aunque el parque tenga cientos de equipos repartidos por toda la empresa, el estado de cada
          zona se lee en segundos: <em>dónde hay que actuar hoy</em>.
        </p>
      </S>

      <S titulo="Diccionario de indicadores">
        <Def termino="Disponibilidad (90 días)">Porcentaje del tiempo que el equipo estuvo operativo en los últimos 90 días, descontando las horas fuera de servicio por fallas. Meta razonable: sobre 97 % en equipos críticos.</Def>
        <Def termino="TMFS — tiempo medio fuera de servicio">Horas promedio que un equipo pasa detenido por cada falla. Refleja la rapidez de la atención y la logística de repuestos: si sube, algo está frenando al área.</Def>
        <Def termino="Diagrama de Pareto">Ordena las causas de falla por las horas que costaron y marca las “pocas vitales” que concentran ~80 % del tiempo perdido. Atacarlas primero produce la mayor mejora con el menor esfuerzo.</Def>
        <Def termino="Consumo de refrigerante">Kilos de gas cargados por equipo. Un equipo sellado no consume gas: cada recarga delata una fuga, y las recargas repetidas (⚠ fuga crónica) justifican una reparación de fondo — el gasto acumulado en gas suele superar el costo de repararla.</Def>
        <Def termino="Criticidad A / B / C">Clasificación del impacto de la falla del equipo: A = operaciones o áreas sensibles, B = confort de áreas de trabajo, C = respaldo disponible o impacto menor.</Def>
        <Def termino="MTBF — tiempo medio entre fallas">Horas de operación que aguanta un equipo, en promedio, antes de volver a fallar (tiempo de operación ÷ número de fallas). Mientras más alto, más confiable. Se calcula con operación de 24 h/día.</Def>
        <Def termino="MTTR — tiempo medio de reparación">Horas que toma en promedio devolver un equipo al servicio tras una falla (horas fuera ÷ número de fallas). Mientras más bajo, mejor respuesta del área.</Def>
        <Def termino="Disponibilidad = MTBF ÷ (MTBF + MTTR)">Fracción del tiempo que el equipo estuvo realmente disponible. Une lo que aguanta sin fallar con lo que tarda en repararse; es el indicador que resume la salud del parque.</Def>
        <Def termino="Confiabilidad R(t)">Probabilidad de que un equipo opere un tiempo dado sin fallar, R(t) = e^(−λ·t), donde λ = 1 ÷ MTBF es la tasa de fallas. Responde “¿qué chance hay de llegar sin fallar a la próxima parada?”.</Def>
        <Def termino="Equipos reincidentes (Pareto por equipo)">Ranking de los equipos que más fallan y más horas fuera acumulan. Los pocos que concentran ~80 % de las fallas son los candidatos a intervención de fondo o reemplazo: priorizarlos da la mayor mejora.</Def>
      </S>

      <S titulo="Rutina recomendada del área">
        <Paso n="1" titulo="Cada día" texto="Registrar las atenciones ejecutadas (con su técnico) el mismo día. Revisar el tablero: amarillos se planifican, rojos se ejecutan, lecturas fuera de rango se inspeccionan." />
        <Paso n="2" titulo="En cada ronda" texto="Tomar lecturas de los equipos críticos y registrarlas — toma segundos y es la alerta más temprana que existe." />
        <Paso n="3" titulo="Cada semana" texto="Revisar ANÁLISIS: la causa dominante del Pareto y los mayores consumos definen las acciones de mejora de la semana." />
        <Paso n="4" titulo="Cada mes" texto="Presentar a la supervisión el resumen del área y los indicadores de confiabilidad (disponibilidad, MTBF, MTTR y equipos reincidentes), que salen listos del sistema y justifican las decisiones de reemplazo o intervención." />
      </S>

      <section style={{ background: T.panel, border: `1.5px dashed ${T.line}`, borderRadius: 8, padding: 16 }}>
        <strong style={{ fontFamily: display, fontSize: 16, textTransform: "uppercase", color: T.inkSoft }}>Mantenimiento del sistema</strong>
        <p style={{ fontSize: 13, color: T.inkSoft, margin: "6px 0 10px" }}>
          Borra todos los equipos, atenciones y lecturas guardados en este dispositivo y devuelve la aplicación a su
          estado inicial. Útil para reiniciar una demostración o empezar el levantamiento real desde cero.
        </p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button style={btnGhost(T.danger)} onClick={onVaciar}>Vaciar todos los datos</button>
        </div>
        <p style={{ fontSize: 12, color: T.inkSoft, margin: "8px 0 0" }}>
          ⚠ "Vaciar todos los datos" borra todos los equipos, atenciones y lecturas de la cuenta (en la nube y en este
          dispositivo) y no se puede deshacer. Para <strong>añadir</strong> equipos sin borrar nada, usa el formulario
          "Nuevo equipo" en la pestaña EQUIPOS.
        </p>
      </section>

      <p style={{ fontSize: 12, color: T.inkSoft, textAlign: "center", margin: "4px 0 0" }}>
        MANTTA · Mantenimiento Preventivo
      </p>
    </div>
  );
}

function Usuarios({ miembros = [], invitaciones = [], yoId, onRol, onQuitar, onInvitar, onCancelar, onRenombrar = () => {} }) {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [rol, setRol] = useState("tecnico");
  const [editId, setEditId] = useState(null);
  const [nombreTmp, setNombreTmp] = useState("");
  const ROLES = [
    { k: "admin", l: "Administrador", c: T.orange },
    { k: "jefe", l: "Jefe", c: "#4A90D9" },
    { k: "supervisor", l: "Supervisor", c: T.ok },
    { k: "tecnico", l: "Técnico", c: T.steel },
  ];
  const rolInfo = (k) => ROLES.find((r) => r.k === k) || ROLES[3];
  const inicial = (n) => { const p = (n || "?").trim().split(/\s+/); const s = p.length >= 2 ? p[0][0] + p[1][0] : (n || "?").replace(/@.*/, "").slice(0, 2); return (s || "?").toUpperCase(); };
  const nAdmins = miembros.filter((m) => m.rol === "admin").length;
  const enviar = () => { if (!email.trim()) { return; } onInvitar(nombre, email, rol); setNombre(""); setEmail(""); setRol("tecnico"); };
  const editar = (m) => { setEditId(m.id); setNombreTmp(m.nombre || ""); };
  const guardarNombre = () => { if (!nombreTmp.trim()) return; onRenombrar(editId, nombreTmp.trim()); setEditId(null); };
  const chip = (info) => ({ fontFamily: display, fontWeight: 700, fontSize: 12.5, textTransform: "uppercase", letterSpacing: "0.03em", padding: "4px 11px", borderRadius: 6, border: `1.5px solid ${info.c}`, color: info.c, background: "transparent", whiteSpace: "nowrap" });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div>
        <h2 style={h2Style}>Usuarios</h2>
        <p style={{ fontSize: 13, color: T.inkSoft, margin: "0 0 4px", maxWidth: "72ch", lineHeight: 1.5 }}>
          Gestiona quién accede a tu empresa y qué puede hacer cada quien. Solo entra la gente que invites.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
        {[["Miembros", miembros.length, T.ink], ["Pendientes", invitaciones.length, T.warn], ["Admins", nAdmins, T.ink]].map(([l, v, c]) => (
          <div key={l} style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 10, padding: "12px 14px" }}>
            <div style={{ fontFamily: display, fontWeight: 600, fontSize: 12, textTransform: "uppercase", letterSpacing: "0.05em", color: T.inkSoft }}>{l}</div>
            <div style={{ fontFamily: mono, fontSize: 24, fontWeight: 600, color: c, marginTop: 2 }}>{v}</div>
          </div>
        ))}
      </div>

      <section style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 12, overflow: "hidden" }}>
        <div style={{ padding: "12px 16px", borderBottom: `1px solid ${T.line}`, fontFamily: display, fontWeight: 700, fontSize: 16, textTransform: "uppercase", letterSpacing: "0.03em" }}>Miembros del equipo</div>
        {miembros.length === 0 && <div style={{ padding: 16, fontSize: 13, color: T.inkSoft }}>No se pudieron cargar los miembros. Revisa tu conexión y vuelve a abrir la pestaña.</div>}
        {miembros.map((m) => {
          const info = rolInfo(m.rol); const soyYo = m.id === yoId;
          return (
            <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 16px", borderBottom: `1px solid ${T.soft2}`, flexWrap: "wrap" }}>
              <div style={{ width: 40, height: 40, borderRadius: "50%", background: soyYo ? T.ink : T.soft2, color: soyYo ? T.orange : T.steel, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: display, fontWeight: 700, fontSize: 15, flexShrink: 0 }}>{inicial(m.nombre)}</div>
              <div style={{ flex: 1, minWidth: 180 }}>
                {editId === m.id ? (
                  <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                    <input value={nombreTmp} onChange={(e) => setNombreTmp(e.target.value)} onKeyDown={(e) => e.key === "Enter" && guardarNombre()} autoFocus placeholder="Nombre del trabajador" style={{ ...inputStyle, width: "auto", fontFamily: body, padding: "6px 10px" }} />
                    <button onClick={guardarNombre} style={btn(T.orange, true)}>Guardar</button>
                    <button onClick={() => setEditId(null)} style={btnGhost(T.inkSoft)}>Cancelar</button>
                  </div>
                ) : (
                  <>
                    <div style={{ fontWeight: 600, fontSize: 14, display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
                      <span>{m.nombre || "(sin nombre)"}</span>
                      {soyYo && <span style={{ fontFamily: mono, fontSize: 11, color: T.inkSoft, fontWeight: 400 }}>· tú</span>}
                      <button onClick={() => editar(m)} title="Editar nombre" aria-label="Editar nombre" style={{ background: "none", border: "none", color: T.steel, cursor: "pointer", padding: 0, display: "inline-flex" }}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
                      </button>
                    </div>
                    <div style={{ fontSize: 12, color: T.inkSoft, fontFamily: mono, wordBreak: "break-all" }}>{m.email || ""}</div>
                  </>
                )}
              </div>
              {soyYo ? (
                <span style={chip(info)}>{info.l}</span>
              ) : (
                <>
                  <select value={m.rol} onChange={(e) => onRol(m.id, e.target.value)} style={{ ...inputStyle, width: "auto", fontFamily: body, fontWeight: 600 }}>
                    {ROLES.map((r) => <option key={r.k} value={r.k}>{r.l}</option>)}
                  </select>
                  <button onClick={() => onQuitar(m.id)} style={btnGhost(T.danger)}>Quitar</button>
                </>
              )}
            </div>
          );
        })}
      </section>

      <section style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderTop: `3px solid ${T.orange}`, borderRadius: 12, padding: 16 }}>
        <strong style={{ fontFamily: display, fontSize: 16, textTransform: "uppercase", letterSpacing: "0.03em" }}>Invitar a alguien</strong>
        <p style={{ fontSize: 12.5, color: T.inkSoft, margin: "4px 0 12px" }}>Al registrarse con ese correo, entra directo a tu empresa con el nombre y rol que le pongas. Nadie puede entrar sin invitación.</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end" }}>
          <Field label="Nombre" ancho={180}><input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre del trabajador" style={inputStyle} /></Field>
          <Field label="Correo" ancho={220}><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="persona@empresa.com" style={inputStyle} /></Field>
          <Field label="Rol" ancho={150}>
            <select value={rol} onChange={(e) => setRol(e.target.value)} style={inputStyle}>{ROLES.map((r) => <option key={r.k} value={r.k}>{r.l}</option>)}</select>
          </Field>
          <button onClick={enviar} style={btn(T.orange)}>Enviar invitación</button>
        </div>
      </section>

      <section style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 12, overflow: "hidden" }}>
        <div style={{ padding: "12px 16px", borderBottom: `1px solid ${T.line}`, display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontFamily: display, fontWeight: 700, fontSize: 16, textTransform: "uppercase", letterSpacing: "0.03em" }}>Invitaciones pendientes</span>
          <span style={{ fontFamily: mono, fontSize: 12, color: T.warn }}>{invitaciones.length}</span>
        </div>
        {invitaciones.length === 0 && <div style={{ padding: 16, fontSize: 13, color: T.inkSoft }}>No hay invitaciones pendientes.</div>}
        {invitaciones.map((i) => {
          const info = rolInfo(i.rol);
          return (
            <div key={i.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 16px", borderBottom: `1px solid ${T.soft2}`, flexWrap: "wrap" }}>
              <div style={{ flex: 1, minWidth: 180 }}>
                <div style={{ fontWeight: 600, fontSize: 14, wordBreak: "break-all" }}>{i.email}</div>
                <div style={{ fontFamily: mono, fontSize: 12, color: T.inkSoft }}>Aún no se registra</div>
              </div>
              <span style={chip(info)}>{info.l}</span>
              <button onClick={() => onCancelar(i.id)} style={btnGhost(T.inkSoft)}>Cancelar</button>
            </div>
          );
        })}
      </section>
    </div>
  );
}

function OjoClave({ ver, onToggle }) {
  return (
    <button type="button" onClick={onToggle} aria-label={ver ? "Ocultar contraseña" : "Mostrar contraseña"} title={ver ? "Ocultar" : "Mostrar"}
      style={{ position: "absolute", top: 0, right: 0, height: "100%", width: 42, display: "flex", alignItems: "center", justifyContent: "center", background: "none", border: "none", cursor: "pointer", color: T.inkSoft, padding: 0 }}>
      {ver ? (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
      ) : (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
      )}
    </button>
  );
}

function MiCuenta({ email, rol, onCerrar }) {
  const inicial = ((email || "?").split("@")[0].slice(0, 2) || "?").toUpperCase();
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 95, background: "rgba(13,13,13,0.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={onCerrar}>
      <div style={{ background: T.panel, borderRadius: 12, width: "100%", maxWidth: 380, borderTop: `5px solid ${T.orange}`, overflow: "hidden", boxShadow: "0 10px 40px rgba(0,0,0,0.35)" }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 13, padding: "18px 18px 16px" }}>
          <div style={{ width: 46, height: 46, borderRadius: "50%", background: T.ink, color: T.orange, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: display, fontWeight: 700, fontSize: 17, flexShrink: 0 }}>{inicial}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 600, fontSize: 14, wordBreak: "break-all", lineHeight: 1.3 }}>{email}</div>
            {rol && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5, marginTop: 5, fontFamily: display, fontWeight: 700, fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.03em", padding: "3px 10px", borderRadius: 6, border: `1.5px solid ${T.orange}`, color: T.orange }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                {rol}
              </span>
            )}
          </div>
          <button onClick={onCerrar} aria-label="Cerrar" style={{ background: "none", border: "none", color: T.inkSoft, fontSize: 22, cursor: "pointer", lineHeight: 1, flexShrink: 0 }}>×</button>
        </div>

        <div style={{ height: 1, background: T.soft2, margin: "0 18px" }} />

        <div style={{ padding: "14px 18px 4px" }}>
          <div style={{ display: "flex", gap: 8, alignItems: "flex-start", background: T.soft, border: `1px solid ${T.line}`, borderRadius: 8, padding: "10px 12px" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={T.frio} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
            <span style={{ fontSize: 12.5, color: T.inkSoft, lineHeight: 1.5 }}>¿Olvidaste tu contraseña? Cierra sesión y usa <b style={{ color: T.ink }}>"¿Olvidaste tu contraseña?"</b> en la pantalla de inicio: te llegará un enlace a tu correo para crear una nueva.</span>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", padding: "14px 18px 16px", marginTop: 8, borderTop: `1px solid ${T.soft2}`, background: T.soft }}>
          <button style={{ fontFamily: display, fontWeight: 700, fontSize: 12.5, letterSpacing: "0.03em", textTransform: "uppercase", borderRadius: 6, padding: "6px 16px", cursor: "pointer", background: T.orange, color: "#141414", border: "none" }} onClick={onCerrar}>Cerrar</button>
        </div>
      </div>
    </div>
  );
}

function NuevaClave({ tema = "auto", onListo }) {
  const [nueva, setNueva] = useState("");
  const [nueva2, setNueva2] = useState("");
  const [ver, setVer] = useState(false);
  const [error, setError] = useState(null);
  const [ok, setOk] = useState(false);
  const [cargando, setCargando] = useState(false);
  const guardar = async () => {
    if (!nueva || !nueva2) { setError("Escribe la nueva contraseña dos veces."); return; }
    if (!claveValida(nueva)) { setError(MSG_CLAVE); return; }
    if (nueva !== nueva2) { setError("Las contraseñas no coinciden."); return; }
    setError(null); setCargando(true);
    const { error: e } = await supabase.auth.updateUser({ password: nueva });
    setCargando(false);
    if (e) { setError(/should contain|password/i.test(e.message || "") ? MSG_CLAVE : "No se pudo actualizar la contraseña. El enlace pudo haber caducado; pide uno nuevo."); return; }
    setOk(true);
  };
  return (
    <div data-theme={tema} style={{ minHeight: "100vh", background: T.bg, fontFamily: body, display: "flex", alignItems: "center", justifyContent: "center", padding: 16, color: T.ink }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap');
        :root{--c-bg:#F2F2F0;--c-panel:#FFFFFF;--c-ink:#141414;--c-inkSoft:#5C5C58;--c-line:#DAD9D4;--c-orange:#FFB800;--c-ok:#2E8B57;--c-danger:#C1272D;--c-inpbg:#FAFBFC;}
        [data-theme="oscuro"]{--c-bg:#15150F;--c-panel:#201F17;--c-ink:#F2F2EC;--c-inkSoft:#A6A59A;--c-line:#33322A;--c-orange:#FFB800;--c-ok:#3DAF6E;--c-danger:#E0565B;--c-inpbg:#1C1B14;}
        @media (prefers-color-scheme: dark){[data-theme="auto"]{--c-bg:#15150F;--c-panel:#201F17;--c-ink:#F2F2EC;--c-inkSoft:#A6A59A;--c-line:#33322A;--c-orange:#FFB800;--c-ok:#3DAF6E;--c-danger:#E0565B;--c-inpbg:#1C1B14;}}`}</style>
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ background: "#0D1015", borderRadius: "10px 10px 0 0", padding: "20px 22px 16px", color: "#fff" }}>
          <h1 style={{ fontFamily: display, fontSize: 24, margin: 0, textTransform: "uppercase", letterSpacing: "0.02em" }}>Nueva contraseña</h1>
          <p style={{ margin: "4px 0 0", fontSize: 12.5, color: "#B5B5B0" }}>Crea una contraseña nueva para tu cuenta.</p>
        </div>
        <div aria-hidden="true" style={{ height: 5, background: "linear-gradient(90deg, #FFB800 0%, #D49400 45%, #8A5E0C 100%)" }} />
        <div style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderTop: "none", borderRadius: "0 0 10px 10px", padding: 22, display: "flex", flexDirection: "column", gap: 12 }}>
          {ok ? (
            <>
              <p style={{ color: T.ok, fontSize: 14, margin: 0, lineHeight: 1.5 }}>Listo, tu contraseña quedó actualizada. Ya puedes entrar con ella.</p>
              <button style={btn(T.orange)} onClick={onListo}>Entrar a la app</button>
            </>
          ) : (
            <>
              <Field label="Nueva contraseña">
                <div style={{ position: "relative" }}>
                  <input style={{ ...inputStyle, paddingRight: 44 }} type={ver ? "text" : "password"} autoComplete="new-password" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={nueva} onChange={(e) => setNueva(e.target.value)} />
                  <OjoClave ver={ver} onToggle={() => setVer((v) => !v)} />
                </div>
              </Field>
              {nueva && <RequisitosClave clave={nueva} />}
              <Field label="Confirmar nueva contraseña">
                <div style={{ position: "relative" }}>
                  <input style={{ ...inputStyle, paddingRight: 44 }} type={ver ? "text" : "password"} autoComplete="new-password" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={nueva2} onChange={(e) => setNueva2(e.target.value)} onKeyDown={(e) => e.key === "Enter" && guardar()} />
                  <OjoClave ver={ver} onToggle={() => setVer((v) => !v)} />
                </div>
              </Field>
              {error && <p style={{ color: T.danger, fontSize: 13, margin: 0 }}>{error}</p>}
              <button style={{ ...btn(T.orange), opacity: cargando ? 0.6 : 1 }} disabled={cargando} onClick={guardar}>{cargando ? "Guardando…" : "Guardar contraseña"}</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Inventario({ recursos = [], onCrear, onAjustar, onEditar, onEliminar, puede = true, area }) {
  const vacio = { nombre: "", cantidad: "", minimo: "", unidad: "" };
  const [nuevo, setNuevo] = useState(false);
  const [editId, setEditId] = useState(null);
  const [f, setF] = useState(vacio);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const botonStock = { width: 32, height: 32, borderRadius: 7, border: "none", background: T.orange, color: "#141414", fontSize: 19, fontWeight: 800, cursor: "pointer", lineHeight: 1, display: "flex", alignItems: "center", justifyContent: "center" };
  const estado = (r) => {
    const c = +r.cantidad || 0, m = +r.minimo || 0;
    if (c <= 0) return { t: "Agotado", bg: T.danger, fg: "#fff" };
    if (c <= m) return { t: "Bajo stock", bg: T.warn, fg: "#141414" };
    return { t: "En stock", bg: T.ok, fg: "#fff" };
  };
  const bajos = recursos.filter((r) => (+r.cantidad || 0) <= (+r.minimo || 0));
  const ordenados = recursos.slice().sort((a, b) => {
    const pa = (+a.cantidad || 0) <= (+a.minimo || 0) ? 0 : 1;
    const pb = (+b.cantidad || 0) <= (+b.minimo || 0) ? 0 : 1;
    return pa - pb || String(a.nombre).localeCompare(String(b.nombre));
  });
  const abrirNuevo = () => { setF(vacio); setEditId(null); setNuevo(true); };
  const abrirEditar = (r) => { setF({ nombre: r.nombre || "", cantidad: String(r.cantidad ?? ""), minimo: String(r.minimo ?? ""), unidad: r.unidad || "" }); setEditId(r.id); setNuevo(true); };
  const guardar = () => {
    if (!f.nombre.trim()) return;
    const datos = { nombre: f.nombre.trim(), cantidad: f.cantidad === "" ? 0 : +f.cantidad, minimo: f.minimo === "" ? 0 : +f.minimo, unidad: f.unidad.trim() };
    if (editId) onEditar(editId, datos); else onCrear(datos);
    setNuevo(false); setEditId(null); setF(vacio);
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div>
        <h2 style={h2Style}>Inventario de recursos</h2>
        <p style={{ fontSize: 13, color: T.inkSoft, margin: "0 0 4px", maxWidth: "72ch", lineHeight: 1.5 }}>Stock de repuestos y materiales del área. Usa − y + para registrar salidas y entradas.</p>
      </div>

      {bajos.length > 0 && (
        <div style={{ background: T.warnbg, border: `1px solid ${T.warn}`, borderRadius: 9, padding: "10px 14px", fontSize: 13, color: T.ink }}>
          ⚠ {bajos.length} recurso{bajos.length === 1 ? "" : "s"} en bajo stock o agotado{bajos.length === 1 ? "" : "s"}.
        </div>
      )}

      <section style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 12, overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", padding: "12px 16px", borderBottom: `1px solid ${T.line}` }}>
          <span style={{ fontFamily: display, fontWeight: 700, fontSize: 16, textTransform: "uppercase", letterSpacing: "0.03em" }}>Stock de recursos</span>
          {puede && <button onClick={abrirNuevo} style={{ marginLeft: "auto", ...btn(T.orange, true) }}>+ Nuevo recurso</button>}
        </div>
        {recursos.length === 0 && <div style={{ padding: 16, fontSize: 13, color: T.inkSoft }}>Aún no hay recursos. Agrega el primero con "+ Nuevo recurso".</div>}
        {ordenados.map((r) => {
          const e = estado(r);
          return (
            <div key={r.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderBottom: `1px solid ${T.soft2}`, flexWrap: "wrap" }}>
              <div style={{ flex: 1, minWidth: 150 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{r.nombre}</div>
                <div style={{ fontFamily: mono, fontSize: 12, color: T.inkSoft, marginTop: 2 }}>{fmt(+r.cantidad || 0)} / mín {fmt(+r.minimo || 0)}{r.unidad ? " " + r.unidad : ""}</div>
              </div>
              <span style={{ fontFamily: display, fontWeight: 700, fontSize: 10.5, textTransform: "uppercase", padding: "3px 10px", borderRadius: 10, background: e.bg, color: e.fg }}>{e.t}</span>
              {puede && (
                <div style={{ display: "flex", gap: 6 }}>
                  <button onClick={() => onAjustar(r.id, -1)} style={botonStock} aria-label="Restar uno">−</button>
                  <button onClick={() => onAjustar(r.id, 1)} style={botonStock} aria-label="Sumar uno">+</button>
                </div>
              )}
              {puede && <button onClick={() => abrirEditar(r)} style={btnGhost(T.steel)}>Editar</button>}
              {puede && <button onClick={() => onEliminar(r.id)} style={btnGhost(T.danger)}>Eliminar</button>}
            </div>
          );
        })}
      </section>

      {nuevo && puede && (
        <section style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderTop: `3px solid ${T.orange}`, borderRadius: 12, padding: 16 }}>
          <strong style={{ fontFamily: display, fontSize: 16, textTransform: "uppercase", letterSpacing: "0.03em" }}>{editId ? "Editar recurso" : "Nuevo recurso"}</strong>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 12 }}>
            <Field label="Nombre del recurso" ancho={220}><input value={f.nombre} onChange={(e) => set("nombre", e.target.value)} placeholder="Aceite 15W-40" style={inputStyle} /></Field>
            <Field label="Cantidad actual" ancho={130}><input type="number" min="0" step="0.1" value={f.cantidad} onChange={(e) => set("cantidad", e.target.value)} placeholder="0" style={inputStyle} /></Field>
            <Field label="Stock mínimo" ancho={130}><input type="number" min="0" step="0.1" value={f.minimo} onChange={(e) => set("minimo", e.target.value)} placeholder="0" style={inputStyle} /></Field>
            <Field label="Unidad" ancho={120}><input value={f.unidad} onChange={(e) => set("unidad", e.target.value)} placeholder="litros, uds…" style={inputStyle} /></Field>
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 14 }}>
            <button onClick={() => { setNuevo(false); setEditId(null); }} style={btnGhost(T.inkSoft)}>Cancelar</button>
            <button onClick={guardar} style={btn(T.orange)}>{editId ? "Guardar" : "Agregar"}</button>
          </div>
        </section>
      )}
    </div>
  );
}

function Areas({ areas = [], error, onReintentar, activa, onCrear, onActualizar, onEliminar, onSeleccionar, colsCostos = false }) {
  const vacio = { nombre: "", termino: "Equipo", mide: "", unidad: "", objMin: "", objMax: "", usaRefrigerante: false, usaInstalados: false, usaInventario: false, usaConsumible: false, consumibleNombre: "", consumibleUnidad: "", tipos: [], tareas: [], causas: [], usaCostos: false, tarifaHora: "" };
  const [modo, setModo] = useState(null); /* null | "new" | id */
  const [f, setF] = useState(vacio);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const abrirNueva = () => { setF(vacio); setModo("new"); };
  const abrirEditar = (a) => { setF({ nombre: a.nombre || "", termino: a.termino || "Equipo", mide: a.mide || "", unidad: a.unidad || "", objMin: a.objMin || "", objMax: a.objMax || "", usaRefrigerante: !!a.usaRefrigerante, usaInstalados: !!a.usaInstalados, usaInventario: !!a.usaInventario, usaConsumible: !!a.usaConsumible, consumibleNombre: a.consumibleNombre || "", consumibleUnidad: a.consumibleUnidad || "", tipos: a.tipos || [], tareas: a.tareas || [], causas: a.causas || [], usaCostos: !!a.usaCostos, tarifaHora: a.tarifaHora || "" }); setModo(a.id); };
  const guardar = () => { if (!f.nombre.trim()) return; const limpio = { ...f, tipos: limpiarLista(f.tipos), tareas: limpiarLista(f.tareas), causas: limpiarLista(f.causas) }; if (modo === "new") onCrear(limpio); else onActualizar(modo, limpio); setModo(null); };
  const txtArea = { ...inputStyle, minHeight: 80, lineHeight: 1.5, resize: "vertical", fontFamily: body };
  const chk = (k, label) => (
    <label style={{ display: "flex", alignItems: "center", gap: 9, cursor: "pointer", fontSize: 13.5, color: T.ink }}>
      <input type="checkbox" checked={!!f[k]} onChange={(e) => set(k, e.target.checked)} style={{ width: 18, height: 18, accentColor: T.orange }} />
      {label}
    </label>
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div>
        <h2 style={h2Style}>Áreas</h2>
        <p style={{ fontSize: 13, color: T.inkSoft, margin: "0 0 4px", maxWidth: "72ch", lineHeight: 1.5 }}>Cada área define a qué le haces mantenimiento. La app adapta los módulos y lleva su análisis por separado.</p>
      </div>

      <section style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderRadius: 12, overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", padding: "12px 16px", borderBottom: `1px solid ${T.line}` }}>
          <span style={{ fontFamily: display, fontWeight: 700, fontSize: 16, textTransform: "uppercase", letterSpacing: "0.03em" }}>Tus áreas</span>
          <button onClick={abrirNueva} style={{ marginLeft: "auto", ...btn(T.orange, true) }}>+ Nueva área</button>
        </div>
        {areas.length === 0 && error && (
          <div style={{ padding: 16, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <span style={{ flex: "1 1 220px", fontSize: 13, color: T.danger }}>No se pudieron cargar tus áreas (puede ser la conexión). Tus datos siguen guardados.</span>
            {onReintentar && <button style={btnGhost(T.steel)} onClick={onReintentar}>Reintentar</button>}
          </div>
        )}
        {areas.length === 0 && !error && <div style={{ padding: 16, fontSize: 13, color: T.inkSoft }}>Aún no hay áreas. Crea la primera con "+ Nueva área".</div>}
        {areas.map((a) => (
          <div key={a.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderBottom: `1px solid ${T.soft2}`, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 180 }}>
              <div style={{ fontWeight: 600, fontSize: 14, display: "flex", alignItems: "center", gap: 8 }}>{a.nombre}{a.id === activa && <span style={{ fontFamily: display, fontWeight: 700, fontSize: 10.5, textTransform: "uppercase", padding: "2px 8px", borderRadius: 5, background: "rgba(255,184,0,0.16)", color: T.orange }}>Activa</span>}</div>
              <div style={{ fontFamily: mono, fontSize: 12, color: T.inkSoft, marginTop: 2 }}>{a.termino}{a.mide ? ` · mide ${a.mide}${a.unidad ? " (" + a.unidad + ")" : ""}` : " · sin medición"}{a.usaConsumible ? ` · ${a.consumibleNombre || "consumible"}` : ""}{a.usaInventario ? " · inventario" : ""}</div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {a.id !== activa && <button onClick={() => onSeleccionar(a.id)} style={btnGhost(T.frio)}>Usar</button>}
              <button onClick={() => abrirEditar(a)} style={btnGhost(T.steel)}>Editar</button>
              <button onClick={() => onEliminar(a.id)} style={btnGhost(T.danger)}>Eliminar</button>
            </div>
          </div>
        ))}
      </section>

      {modo && (
        <section style={{ background: T.panel, border: `1.5px solid ${T.line}`, borderTop: `3px solid ${T.orange}`, borderRadius: 12, padding: 16 }}>
          <strong style={{ fontFamily: display, fontSize: 16, textTransform: "uppercase", letterSpacing: "0.03em" }}>{modo === "new" ? "Nueva área" : "Editar área"}</strong>
          <p style={{ fontSize: 12.5, color: T.inkSoft, margin: "4px 0 12px" }}>Define cómo trabaja esta área. La app adapta los módulos a esto.</p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Field label="Nombre del área" ancho={220}><input value={f.nombre} onChange={(e) => set("nombre", e.target.value)} placeholder="Refrigeración" style={inputStyle} /></Field>
            <Field label="¿Cómo llamas a lo que mantienes?" ancho={220}><input value={f.termino} onChange={(e) => set("termino", e.target.value)} placeholder="Equipo" style={inputStyle} /></Field>
            <Field label="¿Qué mides?" ancho={170}><input value={f.mide} onChange={(e) => set("mide", e.target.value)} placeholder="Temperatura" style={inputStyle} /></Field>
            <Field label="Unidad" ancho={110}><input value={f.unidad} onChange={(e) => set("unidad", e.target.value)} placeholder="°C" style={inputStyle} /></Field>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, margin: "14px 0" }}>
            {chk("usaConsumible", "¿Llevas control de un consumible?")}
            {f.usaConsumible && (
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", padding: 12, background: T.warnbg, border: `1px solid ${T.orange}`, borderRadius: 8 }}>
                <Field label="Nombre del consumible" ancho={200}><input value={f.consumibleNombre} onChange={(e) => set("consumibleNombre", e.target.value)} placeholder="Aceite, Gas, Filtros…" style={inputStyle} /></Field>
                <Field label="Unidad" ancho={120}><input value={f.consumibleUnidad} onChange={(e) => set("consumibleUnidad", e.target.value)} placeholder="litros, kg…" style={inputStyle} /></Field>
                <div style={{ flexBasis: "100%", fontSize: 11.5, color: T.inkSoft }}>Un material que se gasta en cada mantenimiento. Al registrar podrás anotar cuánto se usó, y el total aparece en Análisis.</div>
              </div>
            )}
            {chk("usaInventario", "Usa inventario de recursos (stock)")}
            {colsCostos && chk("usaCostos", "¿Registras costos de mantenimiento?")}
            {colsCostos && f.usaCostos && (
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", padding: 12, background: T.warnbg, border: `1px solid ${T.orange}`, borderRadius: 8 }}>
                <Field label="Tarifa por hora-hombre (USD)" ancho={220}><input type="number" min="0" step="0.01" inputMode="decimal" value={f.tarifaHora} onChange={(e) => set("tarifaHora", e.target.value)} placeholder="5" style={inputStyle} /></Field>
                <div style={{ flexBasis: "100%", fontSize: 11.5, color: T.inkSoft }}>Al registrar un mantenimiento, el jefe o administrador podrá anotar repuestos, servicio externo y horas-hombre (la mano de obra se calcula con esta tarifa). Todo es opcional: si no se conoce un costo, se deja en blanco. Los montos se ven en Análisis.</div>
              </div>
            )}
          </div>
          <div style={{ border: `1px dashed ${T.orange}`, borderRadius: 9, background: T.warnbg, padding: 14, margin: "4px 0 2px" }}>
            <div style={{ fontFamily: display, fontWeight: 800, fontSize: 13, color: "#8A5E0C", textTransform: "uppercase", letterSpacing: "0.03em" }}>Personaliza tu área (opcional)</div>
            <div style={{ fontSize: 11.5, color: T.inkSoft, margin: "3px 0 10px" }}>Una por línea. Si lo dejas vacío, se usa una lista básica. (Refrigeración ya trae las suyas.)</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <Field label={`Tipos de ${(f.termino || "equipo").toLowerCase()}`}><textarea style={txtArea} value={(f.tipos || []).join("\n")} onChange={(e) => set("tipos", e.target.value.split("\n"))} placeholder={"Bomba\nCompresor\nMotor"} /></Field>
              <Field label="Tareas del preventivo (checklist)"><textarea style={txtArea} value={(f.tareas || []).join("\n")} onChange={(e) => set("tareas", e.target.value.split("\n"))} placeholder={"Inspección general\nLimpieza\nLubricación y ajustes"} /></Field>
              <Field label="Causas de falla comunes"><textarea style={txtArea} value={(f.causas || []).join("\n")} onChange={(e) => set("causas", e.target.value.split("\n"))} placeholder={"Falla eléctrica\nDesgaste mecánico\nSobrecalentamiento"} /></Field>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 14 }}>
            <button onClick={() => setModo(null)} style={btnGhost(T.inkSoft)}>Cancelar</button>
            <button onClick={guardar} style={btn(T.orange)}>Guardar área</button>
          </div>
        </section>
      )}
    </div>
  );
}
