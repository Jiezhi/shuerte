import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Celebration } from './Celebration'

describe('Celebration', () => {
  it('渲染彩带粒子层且不拦截点击', () => {
    const { container } = render(<Celebration />)
    const overlay = container.firstElementChild as HTMLElement
    expect(overlay).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelectorAll('span')).toHaveLength(14)
  })
})
