import { Button, Flex, AlertDialog } from '@radix-ui/themes';

export type AlertProps = {
  isOpen: boolean;
  onOpenChange: (value: boolean) => void;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export const Alert = (props: AlertProps) => {
  const { isOpen, onOpenChange, title, description, actionLabel, onAction } = props;

  const close = () => {
    onOpenChange(false);
  };

  const apply = () => {
    if (onAction) {
      onAction();
    }
    onOpenChange(false);
  };

  return (
    <AlertDialog.Root open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialog.Content maxWidth="450px">
        <AlertDialog.Title>{title}</AlertDialog.Title>
        <AlertDialog.Description size="2">{description}</AlertDialog.Description>

        <Flex gap="3" mt="4" justify="end">
          <AlertDialog.Cancel>
            <Button variant="soft" onClick={close}>
              Cancel
            </Button>
          </AlertDialog.Cancel>
          {onAction ? (
            <AlertDialog.Action>
              <Button onClick={apply}>{actionLabel || 'Apply'}</Button>
            </AlertDialog.Action>
          ) : null}
        </Flex>
      </AlertDialog.Content>
    </AlertDialog.Root>
  );
};
