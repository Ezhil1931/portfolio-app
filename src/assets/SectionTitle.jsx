function SectionTitle({ num, title, sub, onTitleDoubleClick }) {
  return (
    <div className='section-head'>
      <div className='title-box'>
        <span className='title-num'>{num}</span>
        <h2 className='title-text' onDoubleClick={onTitleDoubleClick}>{title}</h2>
      </div>
      {sub && <p className='section-sub'>{sub}</p>}
    </div>
  )
}

export default SectionTitle
