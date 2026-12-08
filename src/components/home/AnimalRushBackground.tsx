export function AnimalRushBackground() {
  return <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
    <svg className="absolute inset-0 h-full w-full opacity-[0.22]" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none">
      <g stroke="rgba(196,205,194,.42)" strokeWidth=".7">
        <path d="M-80 206C95 64 230 72 330 159s178 140 319 52 237-148 388-54 230 160 475 11"/><path d="M-92 229C78 91 221 95 319 180s181 139 322 52 237-146 386-52 237 161 480 14"/>
        <path d="M-90 254C71 121 210 117 309 202s186 141 331 55 244-143 390-50 242 159 478 17"/><path d="M-78 281C74 153 203 143 300 226s194 140 341 56 252-141 397-46 243 150 468 17"/>
        <path d="M-86 653c168-147 302-152 409-61s167 132 311 43 235-151 387-60 243 164 485 31"/><path d="M-92 679c158-140 294-148 402-59s169 131 312 43 236-151 386-58 247 164 486 33"/>
        <path d="M-85 707c149-133 285-143 393-57s171 130 316 44 238-149 385-55 250 161 484 38"/><path d="M-68 737c143-128 278-139 386-55s174 127 321 45 242-145 387-51 249 154 475 40"/>
      </g>
    </svg>
    <div className="absolute -right-40 top-[-10%] h-[34rem] w-[34rem] rounded-full bg-emerald-800/25 blur-[110px]" />
    <div className="absolute bottom-[-22%] left-[36%] h-[28rem] w-[34rem] rounded-full bg-amber-700/10 blur-[120px]" />
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,transparent_8%,rgba(10,15,13,.22)_45%,#0a0f0d_100%)]" />
  </div>;
}
