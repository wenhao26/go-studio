/* 登录 / 注册页面示例：字段内联校验、密码可见切换与验证码倒计时。 */
(function () {
  layui.use(['form'], function () {
    var $ = layui.$, form = layui.form;
    var page = document.body.getAttribute('data-page');
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function setFieldError(id, msg) {
      var $input = $('#' + id);
      var $err = $('#err-' + id);
      $input.closest('.ad-auth-field, .ad-auth-agree').toggleClass('is-error', !!msg);
      $err.text(msg || '').prop('hidden', !msg);
      if (msg) {
        $input.attr('aria-invalid', 'true').attr('aria-describedby', 'err-' + id);
      } else {
        $input.removeAttr('aria-invalid').removeAttr('aria-describedby');
      }
    }

    function setNotice(sel, tone, msg) {
      $(sel).text(msg || '').toggleClass('is-success', tone === 'success').prop('hidden', !msg);
    }

    function clearNotice(sel) {
      $(sel).prop('hidden', true).text('');
    }

    $('.ad-auth-toggle').on('click', function () {
      var $btn = $(this);
      var $input = $($btn.attr('data-target'));
      var show = $input.attr('type') === 'password';
      $input.attr('type', show ? 'text' : 'password');
      $btn.attr('aria-label', show ? '隐藏密码' : '显示密码');
      $btn.find('i').attr('class', 'layui-icon ' + (show ? 'layui-icon-eye-invisible' : 'layui-icon-eye'));
    });

    if (page === 'login') {
      $('#loginAccount, #loginPassword').on('input', function () {
        setFieldError(this.id, '');
        clearNotice('#loginNotice');
      });
      form.on('submit(loginSubmit)', function () {
        var account = $.trim($('#loginAccount').val());
        var password = $('#loginPassword').val() || '';
        var first = null;
        clearNotice('#loginNotice');
        setFieldError('loginAccount', account ? '' : '请输入邮箱或手机号');
        if (!account) first = '#loginAccount';
        setFieldError('loginPassword', password ? '' : '请输入登录密码');
        if (!password) first = first || '#loginPassword';
        if (first) {
          $(first).trigger('focus');
          return false;
        }
        setNotice('#loginNotice', 'success', '欢迎回来，' + account + '（演示登录成功）');
        return false;
      });
      $('#loginForgot').on('click', function () {
        setFieldError('loginPassword', '');
        setNotice('#loginNotice', '', '演示环境：请使用注册邮箱重置密码');
      });
    }

    if (page === 'register') {
      var codeTimer = null;

      function validateEmail() {
        var email = $.trim($('#regEmail').val());
        var msg = !email ? '请输入工作邮箱' : (!EMAIL_RE.test(email) ? '请输入有效的邮箱地址' : '');
        setFieldError('regEmail', msg);
        return { ok: !msg, email: email };
      }

      $('#regEmail, #regCode, #regPassword, #regConfirm').on('input', function () {
        setFieldError(this.id, '');
        clearNotice('#registerNotice');
      });
      $('#regPassword').on('input', function () {
        if ($('#regConfirm').val() && $('#regConfirm').val() === $(this).val()) setFieldError('regConfirm', '');
      });
      $('#regCode').on('input', function () {
        $('#regCodeNote').prop('hidden', true);
      });
      form.on('checkbox(regAgree)', function (data) {
        if (data.elem.checked) setFieldError('regAgree', '');
        clearNotice('#registerNotice');
      });

      $('#regSendCode').on('click', function () {
        var check = validateEmail();
        if (!check.ok) {
          $('#regEmail').trigger('focus');
          return;
        }
        clearNotice('#registerNotice');
        setFieldError('regCode', '');
        $('#regCodeNote').text('验证码已发送至 ' + check.email + '（演示）').prop('hidden', false);
        var $btn = $(this).prop('disabled', true).text('60 秒后重发');
        var left = 60;
        if (codeTimer) clearInterval(codeTimer);
        codeTimer = setInterval(function () {
          left -= 1;
          if (left <= 0) {
            clearInterval(codeTimer);
            codeTimer = null;
            $btn.prop('disabled', false).text('重新获取');
          } else {
            $btn.text(left + ' 秒后重发');
          }
        }, 1000);
      });

      form.on('submit(registerSubmit)', function () {
        var email = $.trim($('#regEmail').val());
        var code = $.trim($('#regCode').val());
        var password = $('#regPassword').val() || '';
        var confirm = $('#regConfirm').val() || '';
        var first = null;
        function mark(id, msg) {
          setFieldError(id, msg);
          if (msg && !first) first = '#' + id;
        }
        clearNotice('#registerNotice');
        mark('regEmail', !email ? '请输入工作邮箱' : (!EMAIL_RE.test(email) ? '请输入有效的邮箱地址' : ''));
        mark('regCode', !code ? '请输入邮箱验证码' : (!/^\d{6}$/.test(code) ? '请输入 6 位数字验证码' : ''));
        mark('regPassword', !password ? '请设置登录密码' : (password.length < 6 ? '密码至少需要 6 位字符' : ''));
        mark('regConfirm', !confirm ? '请再次输入密码' : (password && confirm !== password ? '两次输入的密码不一致' : ''));
        mark('regAgree', $('#regAgree').prop('checked') ? '' : '请先阅读并同意《服务条款》与《隐私政策》');
        if (first) {
          $(first).trigger('focus');
          return false;
        }
        setNotice('#registerNotice', 'success', '注册成功，请使用新账号登录（演示）');
        return false;
      });
    }
  });
})();
