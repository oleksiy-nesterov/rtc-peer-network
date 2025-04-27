import { Button, Dialog, Flex, TextArea, Text } from '@radix-ui/themes';
import { ChangeEvent, useState } from 'react';

export type TextAreaDialogProps = {
  isOpen: boolean;
  onOpenChange: (value: boolean) => void;
  title?: string;
  description?: string;
  label?: string;
  placeholder?: string;
  value?: string;
  onApply?: (value: string) => void;
};

export const TextAreaDialog = (props: TextAreaDialogProps) => {
  const { isOpen, onOpenChange, title, description, placeholder, value, label, onApply } = props;
  const [currentValue, setCurrentValue] = useState(value || '');

  const change = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setCurrentValue(e.target.value);
  };

  const close = () => {
    onOpenChange(false);
    setCurrentValue('');
  };

  const apply = () => {
    onApply?.(currentValue);
    close();
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={onOpenChange}>
      <Dialog.Content maxWidth="450px" data-panel-background="translucent">
        {title ? <Dialog.Title>{title}</Dialog.Title> : null}
        {description ? (
          <Dialog.Description size="2" mb="4">
            {description}
          </Dialog.Description>
        ) : null}

        <Flex direction="column" gap="3">
          <label>
            {label ? (
              <Text as="div" size="2" mb="1" weight="bold">
                {label}
              </Text>
            ) : null}
            <TextArea
              value={currentValue}
              onChange={change}
              placeholder={placeholder ? `${placeholder}...` : ''}
              resize="vertical"
              rows={5}
            />
          </label>
        </Flex>

        <Flex gap="3" mt="4" justify="end">
          <Dialog.Close>
            <Button onClick={close} variant="soft">
              Cancel
            </Button>
          </Dialog.Close>
          {onApply ? (
            <Dialog.Close>
              <Button onClick={apply}>Apply</Button>
            </Dialog.Close>
          ) : null}
        </Flex>
      </Dialog.Content>
    </Dialog.Root>
  );
};
