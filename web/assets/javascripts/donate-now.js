var a = 0;
$(window).scroll(function () {
    var oTop = $('#runCounter').offset().top - window.innerHeight;
    if (a == 0 && $(window).scrollTop() > oTop) {
        $('.number').each(function () {
            var $this = $(this),
                countTo = $this.attr('data-count');
            $({
                countNum: $this.text()
            }).animate({
                countNum: countTo
            },
                {
                    duration: 1500,
                    easing: 'swing',
                    step: function () {
                        $this.text(Math.floor(this.countNum));
                    },
                    complete: function () {
                        $this.text(this.countNum);
                        //alert('finished');
                    }

                });
        });
        a = 1;
    }
});
$(document).ready(function () {
    $('.amount-card input').click(function () {
		  var inp_ = $(this);
console.log(inp_);
        $('input:not(:checked)').closest(".amount-card").removeClass("active");
        $('input:checked').closest(".amount-card").addClass("active");
    });
    // ----- Font Size Increase / Decrease ----- //
    $("#smFontd").on("click", function () {
        $(".font-size a").removeClass("active");
        $(this).addClass("active");

        $(".DonateForm .form-heading").css("font-size", "1.25rem");
        $(".DonateLeft h5").css("font-size", "1rem");
        $(".DonateLeft p").css("font-size", ".875rem");
        $(".payment-msg p").css("font-size", ".875rem");
        $(".yd-heading h2").css("font-size", "2rem");
        $(".mb-inner-heading h1").css("font-size", "3rem");
    });
    $("#mdFontd").on("click", function () {
        $(".font-size a").removeClass("active");
        $(this).addClass("active");

        $(".DonateForm .form-heading").css("font-size", "1.5rem");
        $(".DonateLeft h5").css("font-size", "1.25rem");
        $(".DonateLeft p").css("font-size", "1rem");
        $(".payment-msg p").css("font-size", "1rem");
        $(".yd-heading h2").css("font-size", "2.5rem");
        $(".mb-inner-heading h1").css("font-size", "3.5rem");
    });
    $("#lgFontd").on("click", function () {
        $(".font-size a").removeClass("active");
        $(this).addClass("active");

        $(".DonateForm .form-heading").css("font-size", "2rem");
        $(".DonateLeft h5").css("font-size", "1.375rem");
        $(".DonateLeft p").css("font-size", "1.25rem");
        $(".payment-msg p").css("font-size", "1.25rem");
        $(".yd-heading h2").css("font-size", "3.25rem");
        $(".mb-inner-heading h1").css("font-size", "4.0625rem");
    });
});

