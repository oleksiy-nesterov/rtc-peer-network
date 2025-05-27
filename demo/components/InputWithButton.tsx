import { Button, Flex, FlexProps, TextField } from '@radix-ui/themes';
import { Form } from 'radix-ui';
import React, { ChangeEvent, useState } from 'react';

type InputWithButtonProps = Omit<FlexProps, 'onInput'> & {
  value?: string;
  placeholder?: string;
  maxLength?: number;
  buttonLabel?: string;
  autoClear?: boolean;
  icon?: React.ReactNode;
  onInput: (value: string) => void;
  children?: React.ReactNode;
};

export const InputWithButton = (props: InputWithButtonProps) => {
  const {
    value,
    placeholder,
    buttonLabel = 'Ok',
    maxLength = 200,
    autoClear = true,
    icon,
    onInput,
    children,
    ...restProps
  } = props;

  const [currentValue, setCurrentValue] = useState(value || '');

  const change = (e: ChangeEvent<HTMLInputElement>) => {
    setCurrentValue(e.target.value);
  };

  const input = () => {
    onInput(currentValue);
    if (autoClear) {
      setCurrentValue('');
    }
  };

  return (
    <Form.Root>
      <Flex align="center" gap="2" {...restProps}>
        <TextField.Root
          maxLength={maxLength}
          placeholder={placeholder}
          value={currentValue}
          onChange={change}
          onSubmit={input}
          style={{ flex: 1 }}
        >
          {icon ? <TextField.Slot>{icon}</TextField.Slot> : null}
        </TextField.Root>
        <Button onClick={input} disabled={!currentValue}>
          {buttonLabel}
        </Button>
        {children}
      </Flex>
    </Form.Root>
  );
};
