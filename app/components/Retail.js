'use client'
import { useState } from 'react'
import { SecLabel,Card,CardTitle,Badge,THead,TRow,KpiCard,Grid,SignalBadge,fmt,chgClass,chgSign,px } from './ui'

const SECTOR_COLORS = {
  'Banking':'#185FA5','REITs':'#0F6E56','Telco':'#854F0B',
  'Property':'#993C1D','Industrial':'#3C3489','Consumer':'#639922','Healthcare':'#E24B4A',
}

function SectorDot({sector}){
  return <span style={{display:'inline-block',width:8,height:8,borderRadius:'50%',background:SECTOR_COLORS[sector]||'#888',marginRight:5,verticalAlign:'middle'}}/>
}

const TABS=[
  {id:'setups',label:'Key setups'},
  {id:'200dma',label:'200DMA ranker'},
  {id:'volume',label:'High volume'},
  {id:'52w',label:'52W highs'},
  {id:'all',label:'All stocks'},
]

const TALKING_POINTS=[
  {text:'Review open FX positions against overnight moves — check if any stops need adjusting before the session opens.',tag:'FX'},
  {text:'VIX movement signals risk sentiment shift — good moment to discuss position sizing with clients holding leveraged equity CFDs.',tag:'Risk'},
  {text:'Gold is a key watch today — clients long XAU should be aware of USD correlation and review profit targets.',tag:'Commodity'},
  {text:'Brent crude curve in backwardation — relevant talking point for any clients trading energy CFDs.',tag:'Commodity'},
  {text:'Remind AI-eligible clients of the 2% margin benefit vs 5% retail — same capital, 2.5× the position size.',tag:'Macro'},
]

export default function Retail({data, marketData}){
  const [activeTab,setActiveTab]=useState('setups')
  const [showModal,setShowModal]=useState(false)
  if(!data) return null
  const {sectors={},ranked200dma=[],setupsNear200=[],highVolume=[],near52wHigh=[]}=data
  const fx=marketData?.fx||[]
  const macro=marketData?.macro||[]
  const maxVol=Math.max(...fx.map(d=>d.vol30||0),1)

  return(
    <div>
      {/* MARKET SNAPSHOT */}
      {fx.length>0&&(
        <>
          <SecLabel style={{marginTop:0}}>Market snapshot — FX</SecLabel>
          <Grid cols={4}>
            {fx.slice(0,4).map(d=>(
              <KpiCard key={d.name} label={d.name}
                value={px(d.last,d.last>10?2:4)}
                sub={chgSign(d.chgPct)+' today'}
                subClass={chgClass(d.chgPct)}/>
            ))}
          </Grid>
        </>
      )}

      {macro.length>0&&(
        <>
          <SecLabel style={{marginTop:14}}>Market snapshot — indices & commodities</SecLabel>
          <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr) 1fr',gap:10}}>
            {macro.map(d=>(
              <KpiCard key={d.label||d.name} label={d.label||d.name} value={d.value||px(d.last,2)}
                sub={chgSign(d.chgPct)+' today'}
                subClass={chgClass(d.chgPct)}/>
            ))}
          </div>
        </>
      )}

      {/* FX VOL TABLE */}
      {fx.length>0&&(
        <>
          <SecLabel style={{marginTop:14}}>FX volatility (30d realised)</SecLabel>
          <Card>
            <THead cols="90px 75px 65px 1fr 55px">
              <span>Pair</span><span>Price</span><span>Chg%</span><span>30d vol</span><span>Margin</span>
            </THead>
            {fx.map((d,i)=>{
              const pct=maxVol>0?Math.round(((d.vol30||0)/maxVol)*100):0
              const barColor=(d.chgPct||0)>=0?'#1D9E75':'#E24B4A'
              return(
                <TRow key={d.name} cols="90px 75px 65px 1fr 55px" last={i===fx.length-1}>
                  <span style={{fontWeight:500}}>{d.name}</span>
                  <span style={{color:'var(--muted)',fontFamily:'monospace'}}>{px(d.last,d.last>10?2:4)}</span>
                  <span className={chgClass(d.chgPct)}>{chgSign(d.chgPct)}</span>
                  <div style={{display:'flex',alignItems:'center',gap:6}}>
                    <div style={{flex:1,height:4,background:'#EEF0F3',borderRadius:2}}>
                      <div style={{width:`${pct}%`,height:4,borderRadius:2,background:barColor}}/>
                    </div>
                    <span style={{fontSize:11,color:'var(--muted)',minWidth:34}}>{fmt(d.vol30||0)}%</span>
                  </div>
                  <Badge variant="navy">5%</Badge>
                </TRow>
              )
            })}
          </Card>
        </>
      )}

      {/* TALKING POINTS */}
      <Card style={{marginTop:10}}>
        <CardTitle icon="message-circle">Today's talking points</CardTitle>
        {TALKING_POINTS.map((t,i)=>(
          <div key={i} style={{display:'flex',alignItems:'flex-start',gap:10,padding:'9px 0',borderBottom:i<TALKING_POINTS.length-1?'0.5px solid var(--border)':'none'}}>
            <div style={{width:7,height:7,borderRadius:'50%',background:'var(--orange)',flexShrink:0,marginTop:5}}/>
            <div style={{flex:1,fontSize:13,lineHeight:1.5}}>{t.text}</div>
            <Badge variant="navy">{t.tag}</Badge>
          </div>
        ))}
      </Card>

      {/* SPEAK TO AM CTA */}
      <div style={{margin:'16px 0',padding:'18px 22px',background:'var(--navy)',borderRadius:10,display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <div>
          <div style={{fontSize:14,fontWeight:600,color:'#fff',marginBottom:4}}>Need personalised market guidance?</div>
          <div style={{fontSize:12,color:'rgba(255,255,255,0.5)'}}>Your dedicated account manager is here to help you navigate the markets.</div>
        </div>
        <button onClick={()=>setShowModal(true)} style={{
          padding:'10px 20px',background:'var(--orange)',color:'#fff',
          border:'none',borderRadius:7,fontSize:13,fontWeight:600,
          cursor:'pointer',fontFamily:'inherit',whiteSpace:'nowrap',marginLeft:20,
        }}>
          Speak to your account manager
        </button>
      </div>

      {/* MODAL */}
      {showModal&&(
        <div onClick={()=>setShowModal(false)} style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:1000}}>
          <div onClick={e=>e.stopPropagation()} style={{background:'#fff',borderRadius:12,padding:'32px',maxWidth:420,width:'90%',textAlign:'center'}}>
            <div style={{width:48,height:48,background:'var(--orange-lt)',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 16px'}}>
              <i className="ti ti-headset" style={{fontSize:24,color:'var(--orange)'}}/>
            </div>
            <div style={{fontSize:17,fontWeight:600,marginBottom:8}}>Speak to your account manager</div>
            <div style={{fontSize:13,color:'var(--muted)',marginBottom:24,lineHeight:1.6}}>
              Your dedicated CMC Markets account manager is available to discuss your portfolio, market conditions, and trading opportunities.
            </div>
            <div style={{display:'flex',gap:10,justifyContent:'center'}}>
              <button onClick={()=>setShowModal(false)} style={{padding:'10px 20px',background:'#F4F6F9',border:'0.5px solid var(--border)',borderRadius:7,fontSize:13,cursor:'pointer',fontFamily:'inherit'}}>Close</button>
              <button onClick={()=>setShowModal(false)} style={{padding:'10px 20px',background:'var(--orange)',color:'#fff',border:'none',borderRadius:7,fontSize:13,fontWeight:600,cursor:'pointer',fontFamily:'inherit'}}>Request a call back</button>
            </div>
          </div>
        </div>
      )}

      {/* DIVIDER */}
      <div style={{margin:'20px 0 16px',borderTop:'0.5px solid var(--border)'}}/>
      <SecLabel style={{marginTop:0}}>SGX stock screener</SecLabel>

      {/* SUB TABS */}
      <div style={{display:'flex',gap:6,marginBottom:14,flexWrap:'wrap'}}>
        {TABS.map(t=>(
          <button key={t.id} onClick={()=>setActiveTab(t.id)} style={{
            padding:'6px 14px',fontSize:12,fontWeight:500,borderRadius:6,cursor:'pointer',
            border:'0.5px solid',fontFamily:'inherit',
            background:activeTab===t.id?'var(--orange)':'var(--white)',
            color:activeTab===t.id?'#fff':'var(--muted)',
            borderColor:activeTab===t.id?'var(--orange)':'var(--border)',
          }}>{t.label}</button>
        ))}
      </div>

      {activeTab==='setups'&&(
        <div>
          <SecLabel style={{marginTop:0}}>Near 200DMA with elevated volume (within ±3%)</SecLabel>
          <Card>
            <THead cols="110px 70px 65px 65px 70px 70px 80px 1fr">
              <span>Stock</span><span>Sector</span><span>Price</span><span>Chg%</span>
              <span>vs 200DMA</span><span>vs 6M High</span><span>Vol ratio</span><span>Signal</span>
            </THead>
            {setupsNear200.length===0&&<div style={{padding:'12px 0',fontSize:13,color:'var(--muted)'}}>No setups found</div>}
            {setupsNear200.map((s,i)=>(
              <TRow key={s.ticker} cols="110px 70px 65px 65px 70px 70px 80px 1fr" last={i===setupsNear200.length-1}>
                <div><div style={{fontWeight:600,fontSize:12}}>{s.name}</div><div style={{fontSize:10,color:'var(--muted)'}}>{s.ticker}</div></div>
                <div style={{fontSize:11}}><SectorDot sector={s.sector}/>{s.sector}</div>
                <span>{px(s.last)}</span>
                <span className={chgClass(s.chgPct)}>{chgSign(s.chgPct)}</span>
                <span className={s.ma200pct>=0?'up':'dn'}>{chgSign(s.ma200pct)}</span>
                <span className={s.pctFrom6mHigh>=0?'up':'dn'}>{chgSign(s.pctFrom6mHigh)}</span>
                <span style={{color:s.volRatio>2?'var(--orange)':s.volRatio>1.5?'var(--warn)':'var(--muted)'}}>{s.volRatio?`${fmt(s.volRatio)}×`:'—'}</span>
                <SignalBadge signal={s.signal} color={s.signalColor}/>
              </TRow>
            ))}
          </Card>
        </div>
      )}

      {activeTab==='200dma'&&(
        <div>
          <SecLabel style={{marginTop:0}}>All SGX stocks ranked by % distance from 200DMA</SecLabel>
          {Object.entries(
            ranked200dma.reduce((acc,s)=>{if(!acc[s.sector])acc[s.sector]=[];acc[s.sector].push(s);return acc},{})
          ).map(([sector,stocks])=>(
            <Card key={sector} style={{marginBottom:10}}>
              <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:10}}>
                <SectorDot sector={sector}/>
                <span style={{fontSize:13,fontWeight:600}}>{sector}</span>
              </div>
              <THead cols="110px 65px 65px 70px 70px 65px 65px 1fr">
                <span>Stock</span><span>Price</span><span>Chg%</span>
                <span>vs 200DMA</span><span>vs 50DMA</span><span>vs 6M Hi</span><span>52W %ile</span><span>Signal</span>
              </THead>
              {stocks.map((s,i)=>(
                <TRow key={s.ticker} cols="110px 65px 65px 70px 70px 65px 65px 1fr" last={i===stocks.length-1}>
                  <div><div style={{fontWeight:600,fontSize:12}}>{s.name}</div><div style={{fontSize:10,color:'var(--muted)'}}>{s.ticker}</div></div>
                  <span>{px(s.last)}</span>
                  <span className={chgClass(s.chgPct)}>{chgSign(s.chgPct)}</span>
                  <span className={s.ma200pct>=0?'up':'dn'} style={{fontWeight:500}}>{chgSign(s.ma200pct)}</span>
                  <span className={s.ma50pct>=0?'up':'dn'}>{chgSign(s.ma50pct)}</span>
                  <span className={s.pctFrom6mHigh>=0?'up':'dn'}>{chgSign(s.pctFrom6mHigh)}</span>
                  <span style={{color:'var(--muted)'}}>{s.pctile!==null?`${s.pctile}%`:'—'}</span>
                  <SignalBadge signal={s.signal} color={s.signalColor}/>
                </TRow>
              ))}
            </Card>
          ))}
        </div>
      )}

      {activeTab==='volume'&&(
        <div>
          <SecLabel style={{marginTop:0}}>High volume — ratio vs 30d average ({'>'}1.5×)</SecLabel>
          <Card>
            <THead cols="110px 70px 65px 65px 80px 70px 1fr">
              <span>Stock</span><span>Sector</span><span>Price</span><span>Chg%</span>
              <span>Vol ratio</span><span>vs 200DMA</span><span>Signal</span>
            </THead>
            {highVolume.length===0&&<div style={{padding:'12px 0',fontSize:13,color:'var(--muted)'}}>No high volume stocks today</div>}
            {highVolume.map((s,i)=>(
              <TRow key={s.ticker} cols="110px 70px 65px 65px 80px 70px 1fr" last={i===highVolume.length-1}>
                <div><div style={{fontWeight:600,fontSize:12}}>{s.name}</div><div style={{fontSize:10,color:'var(--muted)'}}>{s.ticker}</div></div>
                <div style={{fontSize:11}}><SectorDot sector={s.sector}/>{s.sector}</div>
                <span>{px(s.last)}</span>
                <span className={chgClass(s.chgPct)}>{chgSign(s.chgPct)}</span>
                <span style={{fontWeight:600,color:'var(--orange)'}}>{fmt(s.volRatio)}×</span>
                <span className={s.ma200pct>=0?'up':'dn'}>{chgSign(s.ma200pct)}</span>
                <SignalBadge signal={s.signal} color={s.signalColor}/>
              </TRow>
            ))}
          </Card>
        </div>
      )}

      {activeTab==='52w'&&(
        <div>
          <SecLabel style={{marginTop:0}}>Near 52-week high (within 8%)</SecLabel>
          <Card>
            <THead cols="110px 70px 65px 65px 75px 75px 70px">
              <span>Stock</span><span>Sector</span><span>Price</span><span>Chg%</span>
              <span>52W high</span><span>vs 52W hi</span><span>vs 200DMA</span>
            </THead>
            {near52wHigh.length===0&&<div style={{padding:'12px 0',fontSize:13,color:'var(--muted)'}}>No stocks near 52W high</div>}
            {near52wHigh.map((s,i)=>(
              <TRow key={s.ticker} cols="110px 70px 65px 65px 75px 75px 70px" last={i===near52wHigh.length-1}>
                <div><div style={{fontWeight:600,fontSize:12}}>{s.name}</div><div style={{fontSize:10,color:'var(--muted)'}}>{s.ticker}</div></div>
                <div style={{fontSize:11}}><SectorDot sector={s.sector}/>{s.sector}</div>
                <span>{px(s.last)}</span>
                <span className={chgClass(s.chgPct)}>{chgSign(s.chgPct)}</span>
                <span style={{color:'var(--muted)'}}>{px(s.w52high)}</span>
                <span className={s.pctFrom52wHigh>=0?'up':'dn'} style={{fontWeight:500}}>{chgSign(s.pctFrom52wHigh)}</span>
                <span className={s.ma200pct>=0?'up':'dn'}>{chgSign(s.ma200pct)}</span>
              </TRow>
            ))}
          </Card>
        </div>
      )}

      {activeTab==='all'&&(
        <div>
          {Object.entries(sectors).map(([sector,stocks])=>(
            <Card key={sector} style={{marginBottom:10}}>
              <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:10}}>
                <SectorDot sector={sector}/>
                <span style={{fontSize:13,fontWeight:600}}>{sector}</span>
                <span style={{fontSize:11,color:'var(--muted)',marginLeft:'auto'}}>{stocks.length} stocks</span>
              </div>
              <THead cols="110px 65px 65px 70px 70px 65px 65px 1fr">
                <span>Stock</span><span>Price</span><span>Chg%</span>
                <span>vs 200DMA</span><span>Vol ratio</span><span>1W</span><span>1M</span><span>Signal</span>
              </THead>
              {stocks.map((s,i)=>(
                <TRow key={s.ticker} cols="110px 65px 65px 70px 70px 65px 65px 1fr" last={i===stocks.length-1}>
                  <div><div style={{fontWeight:600,fontSize:12}}>{s.name}</div><div style={{fontSize:10,color:'var(--muted)'}}>{s.ticker}</div></div>
                  <span>{px(s.last)}</span>
                  <span className={chgClass(s.chgPct)}>{chgSign(s.chgPct)}</span>
                  <span className={s.ma200pct>=0?'up':'dn'} style={{fontWeight:500}}>{chgSign(s.ma200pct)}</span>
                  <span style={{color:s.volRatio>2?'var(--orange)':s.volRatio>1.5?'var(--warn)':'var(--muted)'}}>{s.volRatio?`${fmt(s.volRatio)}×`:'—'}</span>
                  <span className={chgClass(s.ret1w)}>{chgSign(s.ret1w)}</span>
                  <span className={chgClass(s.ret1m)}>{chgSign(s.ret1m)}</span>
                  <SignalBadge signal={s.signal} color={s.signalColor}/>
                </TRow>
              ))}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
