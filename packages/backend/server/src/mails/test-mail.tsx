import { brandName } from './brand';
import { Content, P, Template, Title } from './components';

export default function TestMail() {
  return (
    <Template>
      <Title>Test Email from {brandName()}</Title>
      <Content>
        <P>This is a test email from your {brandName()} instance.</P>
      </Content>
    </Template>
  );
}
