// Synthetic diagrams. The adjacent text conveys the same information.
export function DocumentArt() {
  return <svg aria-hidden="true" className="study-art" viewBox="0 0 500 214" fill="none">
    <rect width="500" height="214" fill="#191F50"/>
    <defs><pattern width="17" height="17" patternUnits="userSpaceOnUse" id="paperDots"><circle cx="2" cy="2" r="1" fill="#afbaff" opacity=".25"/></pattern></defs>
    <rect width="500" height="214" fill="url(#paperDots)"/>
    <g transform="translate(63 25) rotate(-5 99 90)">
      <rect x="-7" y="7" width="201" height="211" rx="5" fill="#aeb4db"/>
      <rect width="200" height="211" rx="5" fill="#fffdf6"/>
      <text x="18" y="30" fontFamily="var(--f-display)" fontWeight="600" fill="#111639" fontSize="17">Supply agreement</text>
      <path stroke="#aeb4db" strokeWidth="3.5" d="M18 43h159 M18 53h143 M18 63h152 M18 73h90 M18 127h151 M18 137h135 M18 147h160 M18 157h119"/>
      <rect x="13" y="85" width="172" height="27" rx="3" fill="#ffe096"/>
      <text x="18" y="103" fontSize="14" fill="#12163a">Payment due in <tspan fontWeight="800">30 days</tspan></text>
    </g>
    <path d="M234 118C288 118 270 99 316 99" stroke="#F5B82E" strokeWidth="2" strokeDasharray="4 3"/>
    <circle cx="234" cy="118" r="4" fill="#e29500"/>
    <g transform="translate(296 55)">
      <rect width="159" height="106" rx="9" fill="#fff"/>
      <text x="17" y="24" fontSize="12" fill="#4b5180" fontFamily="var(--f-mono)">PAYMENT TERM</text>
      <text x="17" y="59" fontSize="29" fontWeight="700" fill="#12163a" fontFamily="var(--f-display)">30 days</text>
      <path d="M17 70h125" stroke="#c6cbe6"/><circle cx="22" cy="87" r="4" fill="#1b6e47"/>
      <text x="33" y="91" fontSize="13" fill="#1b6e47">Source · Page 4</text>
    </g>
  </svg>;
}

export function RulesArt() {
  return <svg aria-hidden="true" className="study-art" viewBox="0 0 500 214" fill="none">
    <rect width="500" height="214" fill="#303dbb"/>
    {Array.from({length:15},(_,i)=><path d={'M'+(i*48-180)+' 214l214 -214'} key={i} stroke="#ffffff" strokeOpacity=".08"/>)}
    <g transform="translate(46 28)">
      <rect width="228" height="158" rx="9" fill="#f8f9ff"/>
      <text x="18" y="32" fill="#12163a" fontFamily="var(--f-display)" fontSize="19" fontWeight="700">Approve payment</text>
      <text x="18" y="58" fill="#4b5180" fontSize="14">Reference</text>
      <rect x="18" y="66" width="192" height="30" rx="4" stroke="#9fa7ce" fill="white"/>
      <rect x="18" y="108" width="100" height="32" rx="6" stroke="#b8322a" strokeDasharray="4 3" fill="#f7dedb"/>
      <text x="68" y="129" fill="#992c26" fontFamily="var(--f-mono)" fontSize="12" textAnchor="middle">Missing</text>
      <rect x="127" y="108" width="83" height="32" rx="6" stroke="#62698f"/><text x="168" y="129" fill="#12163a" fontSize="14" textAnchor="middle">Reject</text>
    </g>
    <g transform="translate(294 46)" fontSize="13">
      <rect width="165" height="122" rx="9" fill="#12163a"/>
      <text x="16" y="27" fill="#d9ddf6">System checks</text>
      <text x="16" y="52" fontSize="21" fontWeight="700" fill="white">6 / 6 passed</text>
      <path d="M16 63h133" stroke="#4b5180"/>
      <text x="16" y="84" fill="#d9ddf6">Task</text>
      <text x="16" y="106" fill="#ffca53" fontWeight="700" fontSize="18">Incomplete</text>
    </g>
  </svg>;
}

export function SystemArt() {
  return <svg aria-hidden="true" className="study-art" viewBox="0 0 500 214" fill="none">
    <rect width="500" height="214" fill="#F5B82E"/>
    <defs><pattern id="moduleDots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.25" fill="#12163A" opacity=".17"/></pattern></defs>
    <rect width="500" height="214" fill="url(#moduleDots)"/>
    <g stroke="#12163A" strokeWidth="2.5">
      <path d="M199 107h32q15 0 15-15V68q0-13 13-13h39M246 92v55q0 13 13 13h39"/>
      <path d="m285 46 10 9-10 9m0 87 10 9-10 9"/>
      <rect x="33" y="48" width="166" height="118" rx="9" fill="#12163A"/>
      <rect x="300" y="19" width="165" height="72" rx="9" fill="#fffdf6"/>
      <rect x="300" y="124" width="165" height="72" rx="9" fill="#fffdf6"/>
    </g>
    <g fontFamily="var(--f-mono)" fontSize="14">
      <text x="52" y="81" fill="#FFDA80">Badge · v1</text>
      <text x="52" y="115" fill="white" fontSize="18">tone=</text>
      <text x="52" y="140" fill="#FFADA6" fontSize="20">"danger"</text>
      <text x="320" y="45" fill="#4B5180">Payments</text>
      <text x="320" y="150" fill="#4B5180">Onboarding</text>
    </g>
    <g fill="#12163A" fontFamily="var(--f-display)" fontSize="23" fontWeight="600">
      <text x="320" y="74">Failed</text><text x="320" y="180">Blocked</text>
    </g>
  </svg>;
}
