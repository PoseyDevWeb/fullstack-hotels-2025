import { Box, Input, IconButton, Text } from '@chakra-ui/react'
import { CheckIcon } from '@chakra-ui/icons'

interface Props {
  value: number | null | undefined
  onChange: (val: number | null) => void
  onSave: () => void
  disabled?: boolean
}

export default function PositionInput({ value, onChange, onSave, disabled }: Props) {
  return (
    <Box display="flex" alignItems="center" gap={2}>
      <Text fontSize="xs" color="gray.600">Pos:</Text>
      <Input
        type="number"
        size="xs"
        width="50px"
        value={value ?? ''}
        placeholder="—"
        onChange={(e) => {
          const val = e.target.value.trim()
          onChange(val === '' ? null : parseInt(val, 10))
        }}
        onClick={(e) => e.stopPropagation()}
      />
      <IconButton
        aria-label="sauver"
        icon={<CheckIcon />}
        size="xs"
        colorScheme="green"
        onClick={(e) => {
          e.stopPropagation()
          onSave()
        }}
        isDisabled={disabled}
      />
    </Box>
  )
}
