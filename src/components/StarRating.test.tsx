import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StarRating } from './StarRating'
import styles from './StarRating.module.css'

describe('StarRating', () => {
  it.each([
    [1, 1],
    [2, 2],
    [3, 3],
  ] as const)('%d 星点亮 %d 颗', (stars, litCount) => {
    const { container } = render(<StarRating stars={stars} />)
    expect(container.querySelectorAll(`.${styles.lit}`)).toHaveLength(litCount)
    expect(container.querySelectorAll(`.${styles.dim}`)).toHaveLength(
      3 - litCount,
    )
  })

  it('带无障碍标签', () => {
    const { getByRole } = render(<StarRating stars={2} />)
    expect(getByRole('img', { name: '2 颗星' })).toBeInTheDocument()
  })
})
