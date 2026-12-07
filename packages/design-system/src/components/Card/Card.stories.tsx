import { useState } from 'react'
import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { Button } from '../Button'
import { Card } from './Card'
import type { CardProps, CardTime } from './Card'

/** The "Icon / External link" icon from the Figma icon set: 20px, 1.75 stroke, round caps. */
const ExternalLink = () => (
  <svg width="1.25em" height="1.25em" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path
      d="M9 4H4v12h12v-5M10 10l6-6M12 4h4v4"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

/** Phone width, as in the Figma screens (393 wide with 24px margins). */
const phone: Decorator = (Story) => (
  <div style={{ maxWidth: 345 }}>
    <Story />
  </div>
)

const movie: CardProps = {
  variant: 'movie',
  title: 'The Hunger Games: Sunrise on the Reaping',
  meta: 'Science Fiction, Action / 2026 / M · ★ 7.6',
  synopsis:
    "Return to the world of Panem 24 years before Katniss Everdeen volunteers in her sister's place, commencing on the morning of the reaping of the 50th Hunger Games, also known as the Second Quarter Quell.",
  times: [
    { label: 'HOYTS Eastland @ 8:30pm' },
    { label: 'HOYTS Frankston @ 8:30pm' },
    { label: 'HOYTS Greensborough @ 8:30pm' },
  ],
  action: <Button>Let's watch</Button>,
}

const rivoliTimes: CardTime[] = [
  '8:30pm', 'Tue 10:30am', 'Tue 12:30pm', 'Tue 3:45pm', 'Tue 7:00pm', 'Tue 7:45pm', 'Tue 8:30pm', 'Wed 10:15am',
].map((label, i) => ({ label, soldOut: i === 2 }))

const cinema: CardProps = {
  variant: 'cinema',
  title: 'Village Rivoli',
  meta: '200 Camberwell Road, Hawthorn East · 7.9 km',
  times: rivoliTimes.map((t, i) => ({ ...t, selected: i === 0 })),
  moreLabel: '+1 more',
  action: <Button iconRight={<ExternalLink />}>Buy tickets</Button>,
}

const session: CardProps = {
  variant: 'session',
  title: 'HOYTS Greensborough',
  meta: '25 Main St, Greensborough · 17 km',
  sessionTime: '8:30pm',
  soldOut: false,
  action: <Button iconRight={<ExternalLink />}>Buy tickets</Button>,
}

const meta: Meta<typeof Card> = {
  title: 'Components/Card',
  component: Card,
  parameters: { layout: 'padded' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['movie', 'cinema', 'session'] },
    action: { control: false },
    times: { control: 'object' },
  },
}
export default meta
type Story = StoryObj<typeof Card>

/** Home screen: a film with its next session at the three soonest cinemas. */
export const Movie: Story = { args: movie, decorators: [phone] }

/** Details screen, Closest to me: pick a time and Buy tickets books it. Tue 12:30pm is sold out. */
export const Cinema: Story = {
  args: { ...cinema, times: undefined },
  decorators: [phone],
  render: (args) => {
    const [selected, setSelected] = useState(0)
    return (
      <Card
        {...args}
        times={rivoliTimes.map((t, i) => ({ ...t, selected: i === selected }))}
        onTimeSelect={(_, i) => setSelected(i)}
      />
    )
  },
}

/** Details screen, Showing soonest: one session. Turn on `soldOut` to strike the time through. */
export const Session: Story = { args: session, decorators: [phone] }

/** All three variants side by side, as in the Figma component set. */
export const Variants: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 345px)', gap: 40, alignItems: 'start' }}>
      <Card {...movie} />
      <Card {...cinema} />
      <Card {...session} />
    </div>
  ),
}
