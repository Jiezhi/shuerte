import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { CellState } from '../game/stateMachine'
import { PromptBar } from './PromptBar'

function makeTarget(id: string): CellState {
  return { id, item: { id, display: id, speech: id }, found: false }
}

describe('PromptBar', () => {
  it('顺序模式显示"下一个"与目标内容', () => {
    render(<PromptBar mode="sequential" target={makeTarget('5')} onReplay={() => {}} />)
    expect(screen.getByText('下一个')).toBeInTheDocument()
    expect(screen.getByTestId('prompt-target')).toHaveTextContent('5')
  })

  it('目标模式显示"找一找"与目标内容', () => {
    render(<PromptBar mode="target" target={makeTarget('大')} onReplay={() => {}} />)
    expect(screen.getByText('找一找')).toBeInTheDocument()
    expect(screen.getByTestId('prompt-target')).toHaveTextContent('大')
  })

  it('点击重播按钮回调 onReplay', async () => {
    const onReplay = vi.fn()
    render(<PromptBar mode="target" target={makeTarget('大')} onReplay={onReplay} />)
    await userEvent.click(screen.getByRole('button', { name: '再听一次' }))
    expect(onReplay).toHaveBeenCalledTimes(1)
  })

  it('无目标时不渲染任何内容', () => {
    const { container } = render(
      <PromptBar mode="target" target={undefined} onReplay={() => {}} />,
    )
    expect(container).toBeEmptyDOMElement()
  })
})
