import styled from '@emotion/styled';
import { Flex, Spinner } from '@radix-ui/themes';

const StyledFlex = styled(Flex)`
  position: fixed;
  width: 100dvw;
  height: 100dvh;
  background-color: var(--color-panel-translucent);
  top: 0;
  left: 0;
`;

type SpinnerOverlayProps = {
  isShown?: boolean;
};

export const SpinnerOverlay = ({ isShown }: SpinnerOverlayProps) => {
  return isShown ? (
    <StyledFlex justify="center" align="center">
      <Spinner size="3" />
    </StyledFlex>
  ) : null;
};
